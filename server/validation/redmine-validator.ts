import { redmineService } from '../services/redmine';

interface ValidationResult {
  isValid: boolean;
  error?: string;
  data?: any;
}

/**
 * Validates that a Redmine ID exists in the actual Redmine system
 */
export class RedmineValidator {
  private static validatedIds = new Map<number, boolean>();
  private static validationCache = new Map<number, { isValid: boolean; timestamp: number }>();
  private static readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  /**
   * Verify that a Redmine ID exists in the actual Redmine system
   */
  static async validateRedmineId(redmineId: number): Promise<ValidationResult> {
    if (!redmineService.isConfigured()) {
      return { isValid: false, error: 'Redmine service not configured' };
    }

    // Check cache first
    const cached = this.validationCache.get(redmineId);
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_DURATION) {
      return { isValid: cached.isValid };
    }

    try {
      // Try to fetch the issue directly from Redmine
      const issue = await redmineService.getIssue(redmineId);
      const isValid = !!issue && issue.id === redmineId;
      
      // Cache the result
      this.validationCache.set(redmineId, { isValid, timestamp: Date.now() });
      
      if (isValid) {
        return { isValid: true, data: issue };
      } else {
        console.warn(`Redmine ID ${redmineId} does not exist in Redmine system`);
        return { isValid: false, error: `Redmine ID ${redmineId} not found` };
      }
    } catch (error) {
      console.error(`Error validating Redmine ID ${redmineId}:`, error);
      return { isValid: false, error: `Validation failed: ${error}` };
    }
  }

  /**
   * Validate a batch of Redmine IDs efficiently
   */
  static async validateRedmineIds(redmineIds: number[]): Promise<Map<number, ValidationResult>> {
    const results = new Map<number, ValidationResult>();
    
    // Check which IDs need validation (not in cache or cache expired)
    const toValidate: number[] = [];
    for (const id of redmineIds) {
      const cached = this.validationCache.get(id);
      if (!cached || (Date.now() - cached.timestamp) >= this.CACHE_DURATION) {
        toValidate.push(id);
      } else {
        results.set(id, { isValid: cached.isValid });
      }
    }

    if (toValidate.length === 0) {
      return results;
    }

    try {
      // Fetch all issues at once for efficiency
      const issues = await redmineService.getIssues({ 
        limit: 1000
      });
      
      const foundIds = new Set(issues.map(issue => issue.id));
      
      for (const id of toValidate) {
        const isValid = foundIds.has(id);
        this.validationCache.set(id, { isValid, timestamp: Date.now() });
        results.set(id, { isValid });
        
        if (!isValid) {
          console.warn(`Redmine ID ${id} does not exist in Redmine system`);
        }
      }
    } catch (error) {
      console.error('Error batch validating Redmine IDs:', error);
      // Mark all as invalid if batch validation fails
      for (const id of toValidate) {
        results.set(id, { isValid: false, error: 'Batch validation failed' });
      }
    }

    return results;
  }

  /**
   * Filter out invalid Redmine IDs from data
   */
  static async filterValidRedmineData<T extends { redmineId: number }>(data: T[]): Promise<T[]> {
    if (data.length === 0) return data;

    const redmineIds = data.map(item => item.redmineId).filter(id => id != null);
    const validationResults = await this.validateRedmineIds(redmineIds);
    
    return data.filter(item => {
      if (item.redmineId == null) return true; // Keep items without Redmine ID
      const validation = validationResults.get(item.redmineId);
      return validation?.isValid === true;
    });
  }

  /**
   * Clear validation cache
   */
  static clearCache(): void {
    this.validationCache.clear();
  }
}