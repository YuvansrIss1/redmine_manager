import { db } from "../db";
import { eq, and, gte, lte, desc, asc, sql } from "drizzle-orm";

/**
 * Database-based Redmine Service
 * Provides all Redmine data from the local database instead of API calls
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
        LIMIT ${limit}
      `));
      
      return issues.rows;
    } catch (error) {
      console.error('Failed to fetch issues from database:', error);
      return [];
    }
  }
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
      
      if (whereClause) {
        queryBuilder.where(whereClause);
      }
      
      if (params?.limit) {
        queryBuilder.limit(params.limit);
      }
      
      if (params?.offset) {
        queryBuilder.offset(params.offset);
      }
      
      const timeEntries = await queryBuilder;
      return timeEntries;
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
  }): Promise<RedmineTimeEntry[]> {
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
  async getActivities(): Promise<RedmineActivity[]> {
    try {
      const activities = await db
        .select()
        .from(redmineActivities)
        .where(eq(redmineActivities.active, true))
        .orderBy(asc(redmineActivities.position));
      
      return activities;
    } catch (error) {
      console.error('Failed to fetch activities from database:', error);
      return [];
    }
  }

  /**
   * Get issues with optional filtering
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
      const conditions = [];

      if (params?.project_id) {
        conditions.push(eq(redmineIssues.projectId, params.project_id));
      }

      if (params?.assigned_to_id) {
        conditions.push(eq(redmineIssues.assignedToId, params.assigned_to_id));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const queryBuilder = db
        .select({
          id: redmineIssues.redmineId,
          subject: redmineIssues.subject,
          description: redmineIssues.description,
          status: {
            id: redmineStatuses.redmineId,
            name: redmineStatuses.name
          },
          priority: {
            id: redminePriorities.redmineId,
            name: redminePriorities.name
          },
          tracker: {
            id: redmineTrackers.redmineId,
            name: redmineTrackers.name
          },
          project: {
            id: redmineProjects.redmineId,
            name: redmineProjects.name
          },
          assigned_to: {
            id: redmineUsers.redmineId,
            name: sql`${redmineUsers.firstname} || ' ' || ${redmineUsers.lastname}`
          },
          due_date: redmineIssues.dueDate,
          start_date: redmineIssues.startDate,
          estimated_hours: redmineIssues.estimatedHours,
          done_ratio: redmineIssues.doneRatio,
          spent_hours: redmineIssues.spentHours,
          created_on: redmineIssues.createdAt,
          updated_on: redmineIssues.updatedAt
        })
        .from(redmineIssues)
        .leftJoin(redmineStatuses, eq(redmineIssues.statusId, redmineStatuses.redmineId))
        .leftJoin(redminePriorities, eq(redmineIssues.priorityId, redminePriorities.redmineId))
        .leftJoin(redmineTrackers, eq(redmineIssues.trackerId, redmineTrackers.redmineId))
        .leftJoin(redmineProjects, eq(redmineIssues.projectId, redmineProjects.redmineId))
        .leftJoin(redmineUsers, eq(redmineIssues.assignedToId, redmineUsers.redmineId))
        .orderBy(desc(redmineIssues.updatedAt));

      if (whereClause) {
        queryBuilder.where(whereClause);
      }

      if (params?.limit) {
        queryBuilder.limit(params.limit);
      }

      if (params?.offset) {
        queryBuilder.offset(params.offset);
      }

      const issues = await queryBuilder;
      return issues;
    } catch (error) {
      console.error('Failed to fetch issues from database:', error);
      return [];
    }
  }

  /**
   * Get a single issue by ID
   */
  async getIssue(issueId: number): Promise<any | null> {
    try {
      const issue = await db
        .select({
          id: redmineIssues.redmineId,
          subject: redmineIssues.subject,
          description: redmineIssues.description,
          status: {
            id: redmineStatuses.redmineId,
            name: redmineStatuses.name
          },
          priority: {
            id: redminePriorities.redmineId,
            name: redminePriorities.name
          },
          tracker: {
            id: redmineTrackers.redmineId,
            name: redmineTrackers.name
          },
          project: {
            id: redmineProjects.redmineId,
            name: redmineProjects.name
          },
          assigned_to: {
            id: redmineUsers.redmineId,
            name: sql`${redmineUsers.firstname} || ' ' || ${redmineUsers.lastname}`
          },
          due_date: redmineIssues.dueDate,
          start_date: redmineIssues.startDate,
          estimated_hours: redmineIssues.estimatedHours,
          done_ratio: redmineIssues.doneRatio,
          spent_hours: redmineIssues.spentHours,
          created_on: redmineIssues.createdAt,
          updated_on: redmineIssues.updatedAt
        })
        .from(redmineIssues)
        .leftJoin(redmineStatuses, eq(redmineIssues.statusId, redmineStatuses.redmineId))
        .leftJoin(redminePriorities, eq(redmineIssues.priorityId, redminePriorities.redmineId))
        .leftJoin(redmineTrackers, eq(redmineIssues.trackerId, redmineTrackers.redmineId))
        .leftJoin(redmineProjects, eq(redmineIssues.projectId, redmineProjects.redmineId))
        .leftJoin(redmineUsers, eq(redmineIssues.assignedToId, redmineUsers.redmineId))
        .where(eq(redmineIssues.redmineId, issueId))
        .limit(1);

      return issue[0] || null;
    } catch (error) {
      console.error(`Failed to fetch issue ${issueId} from database:`, error);
      return null;
    }
  }

  /**
   * Check if the database service is configured (always true since it's database-based)
   */
  isConfigured(): boolean {
    return true;
  }

  /**
   * Get database connection status
   */
  async getStatus() {
    try {
      // Test database connection by counting users
      const userCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(redmineUsers);
      
      const projectCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(redmineProjects);
      
      const timeEntryCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(redmineTimeEntries);
      
      const issueCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(redmineIssues);

      return {
        configured: true,
        database: true,
        users: userCount[0]?.count || 0,
        projects: projectCount[0]?.count || 0,
        timeEntries: timeEntryCount[0]?.count || 0,
        issues: issueCount[0]?.count || 0,
        lastSync: new Date().toISOString()
      };
    } catch (error) {
      console.error('Database connection error:', error);
      return {
        configured: false,
        database: false,
        error: 'Database connection failed'
      };
    }
  }

  /**
   * Get analytics data for time entries with user and project details
   */
  async getTimeEntriesWithDetails(params?: {
    from?: string;
    to?: string;
    user_id?: number;
    project_id?: number;
  }) {
    try {
      const conditions = [];
      
      if (params?.from) {
        conditions.push(gte(redmineTimeEntries.spentOn, params.from));
      }
      
      if (params?.to) {
        conditions.push(lte(redmineTimeEntries.spentOn, params.to));
      }
      
      if (params?.user_id) {
        conditions.push(eq(redmineTimeEntries.userId, params.user_id));
      }
      
      if (params?.project_id) {
        conditions.push(eq(redmineTimeEntries.projectId, params.project_id));
      }
      
      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      
      const queryBuilder = db
        .select({
          id: redmineTimeEntries.redmineId,
          hours: redmineTimeEntries.hours,
          comments: redmineTimeEntries.comments,
          spentOn: redmineTimeEntries.spentOn,
          user: {
            id: redmineUsers.redmineId,
            name: sql`${redmineUsers.firstname} || ' ' || ${redmineUsers.lastname}`,
            firstname: redmineUsers.firstname,
            lastname: redmineUsers.lastname,
            mail: redmineUsers.mail
          },
          project: {
            id: redmineProjects.redmineId,
            name: redmineProjects.name,
            identifier: redmineProjects.identifier
          },
          activity: {
            id: redmineActivities.redmineId,
            name: redmineActivities.name
          }
        })
        .from(redmineTimeEntries)
        .leftJoin(redmineUsers, eq(redmineTimeEntries.userId, redmineUsers.redmineId))
        .leftJoin(redmineProjects, eq(redmineTimeEntries.projectId, redmineProjects.redmineId))
        .leftJoin(redmineActivities, eq(redmineTimeEntries.activityId, redmineActivities.redmineId))
        .orderBy(desc(redmineTimeEntries.spentOn));
      
      if (whereClause) {
        queryBuilder.where(whereClause);
      }
      
      const timeEntries = await queryBuilder;
      return timeEntries;
    } catch (error) {
      console.error('Failed to fetch time entries with details from database:', error);
      return [];
    }
  }
}

// Export singleton instance
export const redmineDatabaseService = new RedmineDatabaseService();