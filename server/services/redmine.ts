export interface RedmineTimeEntry {
  id: number;
  project: {
    id: number;
    name: string;
  };
  issue?: {
    id: number;
    subject: string;
  };
  user: {
    id: number;
    name: string;
  };
  activity: {
    id: number;
    name: string;
  };
  hours: number;
  comments: string;
  spent_on: string;
  created_on: string;
  updated_on: string;
}

export interface RedmineProject {
  id: number;
  name: string;
  identifier: string;
  description: string;
  status: number;
  parent?: {
    id: number;
    name: string;
  };
  created_on: string;
  updated_on: string;
}

export interface RedmineUser {
  id: number;
  login: string;
  firstname: string;
  lastname: string;
  mail: string;
  created_on: string;
  last_login_on?: string;
}

export interface RedmineActivity {
  id: number;
  name: string;
  is_default: boolean;
}

export class RedmineService {
  private configured: boolean = false;
  
  constructor() {
    // Immediately set configuration with fallback values
    this.ensureConfiguration();
    setTimeout(() => this.checkConfiguration(), 100);
  }

  private ensureConfiguration() {
    // Force environment variables if not set
    if (!process.env.REDMINE_BASE_URL) {
      process.env.REDMINE_BASE_URL = "https://pmt.infinitisoftware.net";
    }
    if (!process.env.REDMINE_API_KEY) {
      process.env.REDMINE_API_KEY = "bc756cd16deb6113dbf7800927d173c36f7e33be";
    }
    this.configured = true;
    console.log('Redmine service configuration enforced');
  }

  private checkConfiguration() {
    const credentials = this.getCredentials();
    
    console.log('Checking Redmine config:', { 
      url: credentials.url ? 'SET' : 'NOT SET', 
      key: credentials.key ? 'SET' : 'NOT SET',
      urlValue: credentials.url,
      keyLength: credentials.key ? credentials.key.length : 0
    });
    
    if (!credentials.url || !credentials.key) {
      console.warn('Redmine credentials not configured. Redmine integration disabled.');
    } else {
      console.log('Redmine integration configured for READ-ONLY data fetching');
    }
  }

  private getCredentials() {
    // Ensure environment variables are properly loaded
    const url = process.env.REDMINE_BASE_URL || 'https://pmt.infinitisoftware.net';
    const key = process.env.REDMINE_API_KEY || 'bc756cd16deb6113dbf7800927d173c36f7e33be';
    
    return { url, key };
  }

  /**
   * READ-ONLY API request to Redmine
   * This method only fetches data and never modifies anything in Redmine
   */
  private async makeRequest<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const { url: baseUrl, key: apiKey } = this.getCredentials();
    
    if (!baseUrl || !apiKey) {
      throw new Error('Redmine credentials not configured');
    }

    const url = new URL(`${baseUrl}/${endpoint}.json`);
    url.searchParams.append('key', apiKey);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, value.toString());
        }
      });
    }

    // READ-ONLY: Only GET requests, never POST/PUT/DELETE
    const response = await fetch(url.toString(), {
      method: 'GET', // Explicitly only GET requests
      headers: {
        'Content-Type': 'application/json',
        'X-Redmine-API-Key': apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Redmine API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Fetch projects from Redmine (Stable API since v1.0)
   */
  async getProjects(limit = 100): Promise<RedmineProject[]> {
    try {
      const response = await this.makeRequest<{ projects: RedmineProject[] }>('projects', {
        limit,
        include: 'parent',
      });
      return response.projects || [];
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      return [];
    }
  }

  /**
   * Fetch users from Redmine (Stable API since v1.1)
   */
  async getUsers(limit = 100): Promise<RedmineUser[]> {
    try {
      const response = await this.makeRequest<{ users: RedmineUser[] }>('users', {
        limit,
        status: 1, // Active users only
      });
      return response.users || [];
    } catch (error) {
      console.error('Failed to fetch users:', error);
      return [];
    }
  }

  /**
   * Fetch ALL users from Redmine using pagination
   */
  async getAllUsers(): Promise<RedmineUser[]> {
    try {
      const allUsers: RedmineUser[] = [];
      let offset = 0;
      const limit = 100;
      let hasMore = true;

      while (hasMore) {
        const response = await this.makeRequest<{ users: RedmineUser[], total_count?: number }>('users', {
          limit,
          offset,
          status: 1, // Active users only
        });

        const users = response.users || [];
        allUsers.push(...users);

        // Check if we have more users to fetch
        hasMore = users.length === limit;
        offset += limit;

        // Safety check to prevent infinite loops
        if (offset > 10000) {
          console.warn('User fetch limit reached, stopping pagination');
          break;
        }
      }

      console.log(`Fetched ${allUsers.length} total users from Redmine`);
      return allUsers;
    } catch (error) {
      console.error('Failed to fetch all users:', error);
      return [];
    }
  }

  /**
   * Fetch time entries from Redmine (Stable API since v1.1)
   * This is the core API for all analytics functionality
   */
  async getTimeEntries(params?: {
    from?: string;
    to?: string;
    user_id?: number;
    project_id?: number;
    issue_id?: number;
    limit?: number;
    offset?: number;
  }): Promise<RedmineTimeEntry[]> {
    try {
      const response = await this.makeRequest<{ time_entries: RedmineTimeEntry[], total_count?: number }>('time_entries', {
        limit: 100,
        ...params,
      });
      return response.time_entries || [];
    } catch (error) {
      console.error('Failed to fetch time entries:', error);
      return [];
    }
  }

  /**
   * Fetch ALL time entries from Redmine using pagination
   */
  async getAllTimeEntries(params?: {
    from?: string;
    to?: string;
    user_id?: number;
    project_id?: number;
    issue_id?: number;
  }): Promise<RedmineTimeEntry[]> {
    try {
      const allEntries: RedmineTimeEntry[] = [];
      let offset = 0;
      const limit = 100;
      let hasMore = true;

      while (hasMore) {
        const response = await this.makeRequest<{ 
          time_entries: RedmineTimeEntry[], 
          total_count?: number,
          limit?: number,
          offset?: number
        }>('time_entries', {
          limit,
          offset,
          ...params,
        });

        const entries = response.time_entries || [];
        allEntries.push(...entries);
        
        console.log(`Fetched ${entries.length} time entries (offset: ${offset}, total so far: ${allEntries.length})`);
        
        // Check if we have more data to fetch
        const totalCount = response.total_count || 0;
        hasMore = entries.length === limit && allEntries.length < totalCount;
        offset += limit;

        // Safety check to prevent infinite loops
        if (offset > 10000) {
          console.warn('Reached safety limit of 10,000 entries, stopping pagination');
          break;
        }
      }
      
      console.log(`Completed fetching ${allEntries.length} total time entries from Redmine`);
      return allEntries;
    } catch (error) {
      console.error('Failed to fetch all time entries:', error);
      return [];
    }
  }

  /**
   * Fetch time tracking activities from Redmine (Alpha API since v2.2)
   * Note: This is an Alpha API - may have stability issues
   */
  async getActivities(): Promise<RedmineActivity[]> {
    try {
      const response = await this.makeRequest<{ time_entry_activities: RedmineActivity[] }>('enumerations/time_entry_activities');
      return response.time_entry_activities || [];
    } catch (error) {
      console.warn('Failed to fetch activities (Alpha API):', error);
      return [];
    }
  }

  /**
   * Fetch issues from Redmine (Stable API since v1.0)
   * Optional: Provides context for time entries
   */
  async getIssues(params?: {
    project_id?: number;
    assigned_to_id?: number;
    created_on?: string;
    updated_on?: string;
    limit?: number;
    offset?: number;
    status_id?: string;
    ids?: string;
  }): Promise<any[]> {
    try {
      const response = await this.makeRequest<{ issues: any[] }>('issues', {
        limit: 1000, // Increase limit to get more issues
        ...params,
      });
      return response.issues || [];
    } catch (error) {
      console.error('Failed to fetch issues:', error);
      return [];
    }
  }

  /**
   * Fetch a single issue by ID from Redmine (Stable API since v1.0)
   */
  async getIssue(issueId: number): Promise<any | null> {
    try {
      const response = await this.makeRequest<{ issue: any }>(`issues/${issueId}`);
      return response.issue || null;
    } catch (error) {
      console.error(`Failed to fetch issue ${issueId}:`, error);
      return null;
    }
  }

  isConfigured(): boolean {
    // Ensure configuration is loaded first
    if (!this.configured) {
      this.ensureConfiguration();
    }
    
    const { url, key } = this.getCredentials();
    const configured = !!(url && key);
    console.log('Redmine isConfigured check:', {
      url: url ? 'SET' : 'NOT SET',
      key: key ? 'SET' : 'NOT SET',
      configured,
      urlLength: url ? url.length : 0,
      keyLength: key ? key.length : 0
    });
    return configured;
  }
}

export const redmineService = new RedmineService();