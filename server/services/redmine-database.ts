import { db } from "../mysql-db";
import { sql } from "drizzle-orm";

/**
 * Database-based Redmine Service
 * Provides all Redmine data from the local mock database
 */
export class RedmineDatabaseService {
  /**
   * Get all active users from Redmine database
   */
  async getUsers(limit = 100): Promise<any[]> {
    try {
      const users = await db.execute(sql`
        SELECT id, login, firstname, lastname, admin, status, created_on, updated_on
        FROM redmine_users 
        WHERE status = 1 
        ORDER BY firstname, lastname
        LIMIT ${limit}
      `);
      
      return users.rows;
    } catch (error) {
      console.error('Failed to fetch users from database:', error);
      return [];
    }
  }

  /**
   * Get all users (including pagination support)
   */
  async getAllUsers(): Promise<any[]> {
    try {
      const users = await db.execute(sql`
        SELECT id, login, firstname, lastname, admin, status, created_on, updated_on
        FROM redmine_users 
        WHERE status = 1 
        ORDER BY firstname, lastname
      `);
      
      console.log(`Fetched ${users.rows.length} total users from database`);
      return users.rows;
    } catch (error) {
      console.error('Failed to fetch all users from database:', error);
      return [];
    }
  }

  /**
   * Get projects from database
   */
  async getProjects(limit = 100): Promise<any[]> {
    try {
      const projects = await db.execute(sql`
        SELECT id, name, description, identifier, status, is_public, created_on, updated_on
        FROM redmine_projects 
        WHERE status = 1 
        ORDER BY name
        LIMIT ${limit}
      `);
      
      return projects.rows;
    } catch (error) {
      console.error('Failed to fetch projects from database:', error);
      return [];
    }
  }

  /**
   * Get time entries with optional filtering
   */
  async getTimeEntries(params?: {
    from?: string;
    to?: string;
    user_id?: number;
    project_id?: number;
    issue_id?: number;
    limit?: number;
    offset?: number;
  }): Promise<any[]> {
    try {
      let whereConditions = ['1=1'];
      
      if (params?.from) {
        whereConditions.push(`te.spent_on >= '${params.from}'`);
      }
      
      if (params?.to) {
        whereConditions.push(`te.spent_on <= '${params.to}'`);
      }
      
      if (params?.user_id) {
        whereConditions.push(`te.user_id = ${params.user_id}`);
      }
      
      if (params?.project_id) {
        whereConditions.push(`te.project_id = ${params.project_id}`);
      }
      
      if (params?.issue_id) {
        whereConditions.push(`te.issue_id = ${params.issue_id}`);
      }
      
      const whereClause = whereConditions.join(' AND ');
      const limit = params?.limit || 1000;
      const offset = params?.offset || 0;
      
      const timeEntries = await db.execute(sql.raw(`
        SELECT 
          te.id,
          te.project_id,
          te.user_id,
          te.issue_id,
          te.hours,
          te.comments,
          te.activity_id,
          te.spent_on,
          te.tyear,
          te.tmonth,
          te.tweek,
          te.created_on,
          te.updated_on,
          u.login as user_login,
          u.firstname || ' ' || u.lastname as user_name,
          p.name as project_name,
          p.identifier as project_identifier,
          a.name as activity_name
        FROM redmine_time_entries te
        JOIN redmine_users u ON te.user_id = u.id
        JOIN redmine_projects p ON te.project_id = p.id
        JOIN redmine_activities a ON te.activity_id = a.id
        WHERE ${whereClause}
        ORDER BY te.spent_on DESC, te.created_on DESC
        LIMIT ${limit} OFFSET ${offset}
      `));
      
      return timeEntries.rows;
    } catch (error) {
      console.error('Failed to fetch time entries from database:', error);
      return [];
    }
  }

  /**
   * Get all time entries with optional filtering
   */
  async getAllTimeEntries(params?: {
    from?: string;
    to?: string;
    user_id?: number;
    project_id?: number;
    issue_id?: number;
  }): Promise<any[]> {
    try {
      const timeEntries = await this.getTimeEntries({
        ...params,
        limit: 10000 // Large limit to get all entries
      });
      
      console.log(`Completed fetching ${timeEntries.length} total time entries from database`);
      return timeEntries;
    } catch (error) {
      console.error('Failed to fetch all time entries from database:', error);
      return [];
    }
  }

  /**
   * Get activities from database  
   */
  async getActivities(): Promise<any[]> {
    try {
      const activities = await db.execute(sql`
        SELECT id, name, type, active, position, is_default
        FROM redmine_activities 
        WHERE active = 1
        ORDER BY position, name
      `);
      
      return activities.rows;
    } catch (error) {
      console.error('Failed to fetch activities from database:', error);
      return [];
    }
  }

  /**
   * Get issues from database
   */
  async getIssues(params?: {
    project_id?: number;
    assigned_to_id?: number;
    status_id?: number;
    limit?: number;
    offset?: number;
    created_on?: string;
    updated_on?: string;
    ids?: string;
  }): Promise<any[]> {
    try {
      let whereConditions = ['1=1'];
      
      if (params?.project_id) {
        whereConditions.push(`i.project_id = ${params.project_id}`);
      }
      
      if (params?.assigned_to_id) {
        whereConditions.push(`i.assigned_to_id = ${params.assigned_to_id}`);
      }
      
      if (params?.status_id) {
        whereConditions.push(`i.status_id = ${params.status_id}`);
      }
      
      const whereClause = whereConditions.join(' AND ');
      const limit = params?.limit || 100;
      const offset = params?.offset || 0;
      
      const issues = await db.execute(sql.raw(`
        SELECT 
          i.id,
          i.tracker_id,
          i.project_id,
          i.subject,
          i.description,
          i.status_id,
          i.assigned_to_id,
          i.priority_id,
          i.author_id,
          i.created_on,
          i.updated_on,
          i.done_ratio,
          i.estimated_hours,
          p.name as project_name,
          author.firstname || ' ' || author.lastname as author_name,
          assigned.firstname || ' ' || assigned.lastname as assigned_to_name
        FROM redmine_issues i
        JOIN redmine_projects p ON i.project_id = p.id
        JOIN redmine_users author ON i.author_id = author.id
        LEFT JOIN redmine_users assigned ON i.assigned_to_id = assigned.id
        WHERE ${whereClause}
        ORDER BY i.updated_on DESC
        LIMIT ${limit} OFFSET ${offset}
      `));
      
      return issues.rows;
    } catch (error) {
      console.error('Failed to fetch issues from database:', error);
      return [];
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(id: number): Promise<any | null> {
    try {
      const result = await db.execute(sql`
        SELECT id, login, firstname, lastname, admin, status, created_on, updated_on
        FROM redmine_users 
        WHERE id = ${id} AND status = 1
      `);
      
      return result.rows[0] || null;
    } catch (error) {
      console.error('Failed to fetch user by ID from database:', error);
      return null;
    }
  }

  /**
   * Get project by ID
   */
  async getProjectById(id: number): Promise<any | null> {
    try {
      const result = await db.execute(sql`
        SELECT id, name, description, identifier, status, is_public, created_on, updated_on
        FROM redmine_projects 
        WHERE id = ${id} AND status = 1
      `);
      
      return result.rows[0] || null;
    } catch (error) {
      console.error('Failed to fetch project by ID from database:', error);
      return null;
    }
  }

  /**
   * Get time entries count for a date range
   */
  async getTimeEntriesCount(from?: string, to?: string): Promise<number> {
    try {
      let whereConditions = ['1=1'];
      
      if (from) {
        whereConditions.push(`spent_on >= '${from}'`);
      }
      
      if (to) {
        whereConditions.push(`spent_on <= '${to}'`);
      }
      
      const whereClause = whereConditions.join(' AND ');
      
      const result = await db.execute(sql.raw(`
        SELECT COUNT(*) as count
        FROM redmine_time_entries 
        WHERE ${whereClause}
      `));
      
      return parseInt(result.rows[0]?.count || '0');
    } catch (error) {
      console.error('Failed to get time entries count:', error);
      return 0;
    }
  }

  /**
   * Get total hours for a date range
   */
  async getTotalHours(from?: string, to?: string): Promise<number> {
    try {
      let whereConditions = ['1=1'];
      
      if (from) {
        whereConditions.push(`spent_on >= '${from}'`);
      }
      
      if (to) {
        whereConditions.push(`spent_on <= '${to}'`);
      }
      
      const whereClause = whereConditions.join(' AND ');
      
      const result = await db.execute(sql.raw(`
        SELECT SUM(hours) as total_hours
        FROM redmine_time_entries 
        WHERE ${whereClause}
      `));
      
      return parseFloat(result.rows[0]?.total_hours || '0');
    } catch (error) {
      console.error('Failed to get total hours:', error);
      return 0;
    }
  }

  /**
   * Health check - verify database connection and tables
   */
  async healthCheck(): Promise<boolean> {
    try {
      // Check if all required tables exist and have data
      const tablesCheck = await db.execute(sql`
        SELECT 
          (SELECT COUNT(*) FROM redmine_users) as users_count,
          (SELECT COUNT(*) FROM redmine_projects) as projects_count,
          (SELECT COUNT(*) FROM redmine_time_entries) as time_entries_count,
          (SELECT COUNT(*) FROM redmine_activities) as activities_count
      `);
      
      const counts = tablesCheck.rows[0];
      console.log('Database health check:', counts);
      
      return counts?.users_count > 0 && 
             counts?.projects_count > 0 && 
             counts?.time_entries_count > 0 && 
             counts?.activities_count > 0;
    } catch (error) {
      console.error('Database health check failed:', error);
      return false;
    }
  }

  /**
   * Check if the service is configured (always true for mock database)
   */
  isConfigured(): boolean {
    return true;
  }

  /**
   * Test database connection
   */
  async testConnection(): Promise<{ connected: boolean; userCount: number; timeEntryCount: number }> {
    try {
      const result = await db.execute(sql`
        SELECT 
          (SELECT COUNT(*) FROM redmine_users) as user_count,
          (SELECT COUNT(*) FROM redmine_time_entries) as time_entry_count
      `);
      
      const counts = result.rows[0];
      return {
        connected: true,
        userCount: parseInt(counts?.user_count || '0'),
        timeEntryCount: parseInt(counts?.time_entry_count || '0')
      };
    } catch (error) {
      console.error('Database connection test failed:', error);
      return {
        connected: false,
        userCount: 0,
        timeEntryCount: 0
      };
    }
  }
}

// Export a singleton instance
export const redmineDatabaseService = new RedmineDatabaseService();