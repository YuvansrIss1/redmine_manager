import { db } from "./db";
import { eq, and, gte, lte, desc, asc, sql, count } from "drizzle-orm";

// Use existing PostgreSQL database with Redmine data
export class UpdatedRedmineStorage {
  // Users operations
  async getRedmineUsers() {
    return await db.execute(sql`SELECT id, login, firstname, lastname, admin, status, last_login_on, created_on FROM users WHERE status = 1`);
  }

  async getRedmineUserById(id: number) {
    const result = await db.execute(sql`SELECT * FROM users WHERE id = ${id} LIMIT 1`);
    return result.rows[0];
  }

  async getRedmineUserByLogin(login: string) {
    const result = await db.execute(sql`SELECT * FROM users WHERE login = ${login} LIMIT 1`);
    return result.rows[0];
  }

  // Projects operations
  async getProjects() {
    return await db.execute(sql`SELECT id, name, description, identifier, status, is_public FROM projects WHERE status = 1`);
  }

  async getProjectById(id: number) {
    const result = await db.execute(sql`SELECT * FROM projects WHERE id = ${id} LIMIT 1`);
    return result.rows[0];
  }

  // Time entries operations with detailed joins
  async getTimeEntries(filters: {
    userId?: string;
    projectId?: string;
    activityId?: string;
    startDate?: string;
    endDate?: string;
  } = {}) {
    let query = `
      SELECT 
        te.id, te.user_id, te.project_id, te.activity_id, te.hours, 
        te.comments, te.spent_on, te.created_on, te.updated_on, te.issue_id,
        u.login as user_login, u.firstname as user_firstname, u.lastname as user_lastname,
        p.name as project_name, p.identifier as project_identifier,
        e.name as activity_name
      FROM time_entries te
      LEFT JOIN users u ON te.user_id = u.id
      LEFT JOIN projects p ON te.project_id = p.id
      LEFT JOIN enumerations e ON te.activity_id = e.id AND e.type = 'TimeEntryActivity'
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramIndex = 1;

    // Apply filters
    if (filters.userId && filters.userId !== 'all') {
      query += ` AND te.user_id = $${paramIndex}`;
      params.push(parseInt(filters.userId));
      paramIndex++;
    }
    
    if (filters.projectId && filters.projectId !== 'all') {
      query += ` AND te.project_id = $${paramIndex}`;
      params.push(parseInt(filters.projectId));
      paramIndex++;
    }
    
    if (filters.activityId && filters.activityId !== 'all') {
      query += ` AND te.activity_id = $${paramIndex}`;
      params.push(parseInt(filters.activityId));
      paramIndex++;
    }
    
    if (filters.startDate) {
      query += ` AND te.spent_on >= $${paramIndex}`;
      params.push(filters.startDate);
      paramIndex++;
    }
    
    if (filters.endDate) {
      query += ` AND te.spent_on <= $${paramIndex}`;
      params.push(filters.endDate);
      paramIndex++;
    }

    query += ` ORDER BY te.spent_on DESC LIMIT 1000`;

    const result = await db.execute(sql.raw(query, ...params));
    return result.rows;
  }

  // Issues operations
  async getIssues(filters: {
    userId?: string;
    projectId?: string;
    statusId?: string;
    assignedToId?: string;
  } = {}) {
    let query = `
      SELECT 
        i.id, i.subject, i.description, i.status_id, i.priority_id, 
        i.assigned_to_id, i.author_id, i.project_id, i.tracker_id,
        i.created_on, i.updated_on, i.start_date, i.due_date, 
        i.estimated_hours, i.done_ratio,
        p.name as project_name,
        u.login as assigned_user_login, u.firstname as assigned_user_firstname, u.lastname as assigned_user_lastname
      FROM issues i
      LEFT JOIN projects p ON i.project_id = p.id
      LEFT JOIN users u ON i.assigned_to_id = u.id
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramIndex = 1;

    // Apply filters
    if (filters.userId && filters.userId !== 'all') {
      query += ` AND i.assigned_to_id = $${paramIndex}`;
      params.push(parseInt(filters.userId));
      paramIndex++;
    }
    
    if (filters.projectId && filters.projectId !== 'all') {
      query += ` AND i.project_id = $${paramIndex}`;
      params.push(parseInt(filters.projectId));
      paramIndex++;
    }
    
    if (filters.statusId && filters.statusId !== 'all') {
      query += ` AND i.status_id = $${paramIndex}`;
      params.push(parseInt(filters.statusId));
      paramIndex++;
    }

    query += ` ORDER BY i.updated_on DESC LIMIT 500`;

    const result = await db.execute(sql.raw(query, ...params));
    return result.rows;
  }

  // Activities operations
  async getActivities() {
    const result = await db.execute(sql`
      SELECT id, name, type, active, position 
      FROM enumerations 
      WHERE type = 'TimeEntryActivity' AND active = 1 
      ORDER BY position
    `);
    return result.rows;
  }

  async getActivityById(id: number) {
    const result = await db.execute(sql`SELECT * FROM enumerations WHERE id = ${id} AND type = 'TimeEntryActivity' LIMIT 1`);
    return result.rows[0];
  }

  // Analytics methods
  async getWorkingHoursAnalysis(filters: any) {
    const timeEntries = await this.getTimeEntries(filters);
    
    let totalHours = 0;
    const dailyHours: Record<string, number> = {};
    
    for (const entry of timeEntries) {
      const hours = parseFloat(entry.hours) || 0;
      totalHours += hours;
      const dateStr = entry.spent_on?.toString().split('T')[0] || '';
      dailyHours[dateStr] = (dailyHours[dateStr] || 0) + hours;
    }

    const workingDays = Object.keys(dailyHours).length;
    const averageHoursPerDay = workingDays > 0 ? totalHours / workingDays : 0;
    
    // Calculate optimal, overworked, and underworked hours
    const optimalDaily = 8; // Standard work day
    let optimalHours = 0;
    let overworkedHours = 0;
    let underworkedHours = 0;

    Object.values(dailyHours).forEach(hours => {
      if (hours >= 7 && hours <= 9) {
        optimalHours += hours;
      } else if (hours > 9) {
        optimalHours += optimalDaily;
        overworkedHours += hours - optimalDaily;
      } else if (hours > 0) {
        underworkedHours += optimalDaily - hours;
      }
    });

    return {
      totalHours,
      averageHoursPerDay,
      workingDays,
      optimalHours,
      overworkedHours,
      underworkedHours,
      dailyHours
    };
  }

  async getActivityBreakdown(filters: any) {
    const timeEntries = await this.getTimeEntries(filters);
    
    const activityMap: Record<string, { name: string; hours: number; count: number }> = {};
    let totalHours = 0;
    
    for (const entry of timeEntries) {
      const activityName = entry.activity_name || 'Unknown';
      const hours = parseFloat(entry.hours) || 0;
      totalHours += hours;
      
      if (!activityMap[activityName]) {
        activityMap[activityName] = { name: activityName, hours: 0, count: 0 };
      }
      activityMap[activityName].hours += hours;
      activityMap[activityName].count += 1;
    }

    return Object.values(activityMap).map(activity => ({
      category: activity.name,
      hours: Math.round(activity.hours * 100) / 100,
      percentage: totalHours > 0 ? Math.round((activity.hours / totalHours) * 10000) / 100 : 0,
      keyActivities: [activity.name]
    })).sort((a, b) => b.hours - a.hours);
  }

  // Database status check
  async testConnection() {
    try {
      const result = await db.execute(sql`SELECT COUNT(*) as count FROM users`);
      return {
        connected: true,
        userCount: result.rows[0]?.count || 0
      };
    } catch (error) {
      return {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}

export const updatedRedmineStorage = new UpdatedRedmineStorage();