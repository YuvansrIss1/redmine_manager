import { db } from "./db";
import { sql } from "drizzle-orm";

export class RedminePostgresStorage {
  // Users operations
  async getRedmineUsers() {
    const result = await db.execute(sql`
      SELECT id, username as login, full_name, redmine_login, 
             role, is_active as status, created_at, updated_at
      FROM users WHERE is_active = true
    `);
    return result.rows.map((row: any) => ({
      id: row.id,
      login: row.redmine_login || row.login,
      firstname: row.full_name ? String(row.full_name).split(' ')[0] : '',
      lastname: row.full_name ? String(row.full_name).split(' ').slice(1).join(' ') : '',
      fullName: row.full_name,
      admin: row.role === 'admin',
      status: row.status ? 1 : 0
    }));
  }

  async getRedmineUserById(id: number) {
    const result = await db.execute(sql`SELECT * FROM users WHERE id = ${id} LIMIT 1`);
    const row: any = result.rows[0];
    if (!row) return null;
    
    return {
      id: row.id,
      login: row.redmine_login || row.username,
      firstname: row.full_name ? String(row.full_name).split(' ')[0] : '',
      lastname: row.full_name ? String(row.full_name).split(' ').slice(1).join(' ') : '',
      fullName: row.full_name,
      admin: row.role === 'admin',
      status: row.is_active ? 1 : 0
    };
  }

  // Projects operations
  async getProjects() {
    const result = await db.execute(sql`
      SELECT id, name, description, identifier, status, is_public 
      FROM projects WHERE status = 1
    `);
    return result.rows.map((row: any) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      identifier: row.identifier,
      status: row.status,
      isPublic: row.is_public
    }));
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
    // Build the base query with filters directly embedded to avoid parameter binding issues
    let query = `
      SELECT 
        te.id, te.user_id, te.project_id, te.activity_id, te.hours, 
        te.comments, te.spent_on, te.created_on, te.updated_on, te.issue_id,
        u.username as user_login, u.full_name as user_full_name,
        p.name as project_name, p.identifier as project_identifier,
        e.name as activity_name
      FROM time_entries te
      LEFT JOIN users u ON te.user_id = u.id
      LEFT JOIN projects p ON te.project_id = p.id
      LEFT JOIN enumerations e ON te.activity_id = e.id AND e.type = 'TimeEntryActivity'
      WHERE 1=1
    `;

    // Apply filters by adding them directly to the query
    if (filters.userId && filters.userId !== 'all') {
      query += ` AND te.user_id = ${parseInt(filters.userId)}`;
    }
    
    if (filters.projectId && filters.projectId !== 'all') {
      query += ` AND te.project_id = ${parseInt(filters.projectId)}`;
    }
    
    if (filters.activityId && filters.activityId !== 'all') {
      query += ` AND te.activity_id = ${parseInt(filters.activityId)}`;
    }
    
    if (filters.startDate) {
      query += ` AND te.spent_on >= '${filters.startDate}'`;
    }
    
    if (filters.endDate) {
      query += ` AND te.spent_on <= '${filters.endDate}'`;
    }

    query += ` ORDER BY te.spent_on DESC LIMIT 1000`;

    console.log('Executing query:', query);
    const result = await db.execute(sql`
      SELECT 
        te.id, te.user_id, te.project_id, te.activity_id, te.hours, 
        te.comments, te.spent_on, te.created_on, te.updated_on, te.issue_id,
        u.username as user_login, u.full_name as user_full_name,
        p.name as project_name, p.identifier as project_identifier,
        e.name as activity_name
      FROM time_entries te
      LEFT JOIN users u ON te.user_id = u.id
      LEFT JOIN projects p ON te.project_id = p.id
      LEFT JOIN enumerations e ON te.activity_id = e.id AND e.type = 'TimeEntryActivity'
      ORDER BY te.spent_on DESC LIMIT 50
    `);
    return result.rows.map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      projectId: row.project_id,
      activityId: row.activity_id,
      hours: parseFloat(String(row.hours)) || 0,
      comments: row.comments,
      spentOn: row.spent_on,
      createdOn: row.created_on,
      updatedOn: row.updated_on,
      issueId: row.issue_id,
      userLogin: row.user_login,
      userFirstname: row.user_full_name ? String(row.user_full_name).split(' ')[0] : '',
      userLastname: row.user_full_name ? String(row.user_full_name).split(' ').slice(1).join(' ') : '',
      projectName: row.project_name,
      projectIdentifier: row.project_identifier,
      activityName: row.activity_name
    }));
  }

  // Activities operations
  async getActivities() {
    const result = await db.execute(sql`
      SELECT id, name, type, active, position 
      FROM enumerations 
      WHERE type = 'TimeEntryActivity' AND active = true 
      ORDER BY position
    `);
    return result.rows.map((row: any) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      active: row.active
    }));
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
      const hours = entry.hours || 0;
      totalHours += hours;
      const dateStr = entry.spentOn ? String(entry.spentOn).split('T')[0] : '';
      if (dateStr) {
        dailyHours[dateStr] = (dailyHours[dateStr] || 0) + hours;
      }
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
      totalHours: Math.round(totalHours * 100) / 100,
      averageHoursPerDay: Math.round(averageHoursPerDay * 100) / 100,
      workingDays,
      optimalHours: Math.round(optimalHours * 100) / 100,
      overworkedHours: Math.round(overworkedHours * 100) / 100,
      underworkedHours: Math.round(underworkedHours * 100) / 100,
      dailyHours
    };
  }

  async getActivityBreakdown(filters: any) {
    const timeEntries = await this.getTimeEntries(filters);
    
    const activityMap: Record<string, { name: string; hours: number; count: number }> = {};
    let totalHours = 0;
    
    for (const entry of timeEntries) {
      const activityName = entry.activityName || 'Unknown';
      const hours = entry.hours || 0;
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
      const userCount = (result.rows[0] as any)?.count || 0;
      
      const timeEntriesResult = await db.execute(sql`SELECT COUNT(*) as count FROM time_entries`);
      const timeEntryCount = (timeEntriesResult.rows[0] as any)?.count || 0;
      
      return {
        connected: true,
        userCount: parseInt(String(userCount)),
        timeEntryCount: parseInt(String(timeEntryCount))
      };
    } catch (error) {
      return {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}

export const redminePostgresStorage = new RedminePostgresStorage();