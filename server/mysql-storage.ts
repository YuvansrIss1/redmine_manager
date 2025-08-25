import { 
  redmineUsers, 
  redmineProjects, 
  redmineActivities, 
  redmineTimeEntries,
  redmineIssues,
  users,
  userSessions
} from "../shared/mysql-schema";
import { mysqlDb } from "./mysql-db";
import { eq, and, gte, lte, desc, asc, sql } from "drizzle-orm";

export class MySQLStorage {
  // Redmine Users operations
  async getRedmineUsers() {
    return await mysqlDb.select().from(redmineUsers).where(eq(redmineUsers.status, 1));
  }

  async getRedmineUserById(id: number) {
    const result = await mysqlDb.select().from(redmineUsers).where(eq(redmineUsers.id, id)).limit(1);
    return result[0];
  }

  async getRedmineUserByLogin(login: string) {
    const result = await mysqlDb.select().from(redmineUsers).where(eq(redmineUsers.login, login)).limit(1);
    return result[0];
  }

  // App Users operations (for authentication)
  async getAppUserById(id: number) {
    const result = await mysqlDb.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getAppUserByEmail(email: string) {
    const result = await mysqlDb.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createAppUser(userData: any) {
    const result = await mysqlDb.insert(users).values(userData);
    return result;
  }

  // Projects operations
  async getProjects() {
    return await mysqlDb.select().from(redmineProjects).where(eq(redmineProjects.status, 1));
  }

  async getProjectById(id: number) {
    const result = await mysqlDb.select().from(redmineProjects).where(eq(redmineProjects.id, id)).limit(1);
    return result[0];
  }

  // Time entries operations
  async getTimeEntries(filters: {
    userId?: string;
    projectId?: string;
    activityId?: string;
    startDate?: string;
    endDate?: string;
  } = {}) {
    let query = mysqlDb.select({
      id: redmineTimeEntries.id,
      userId: redmineTimeEntries.userId,
      projectId: redmineTimeEntries.projectId,
      activityId: redmineTimeEntries.activityId,
      hours: redmineTimeEntries.hours,
      comments: redmineTimeEntries.comments,
      spentOn: redmineTimeEntries.spentOn,
      createdOn: redmineTimeEntries.createdOn,
      updatedOn: redmineTimeEntries.updatedOn,
      issueId: redmineTimeEntries.issueId,
      // Join with user details
      userLogin: redmineUsers.login,
      userFirstname: redmineUsers.firstname,
      userLastname: redmineUsers.lastname,
      // Join with project details
      projectName: redmineProjects.name,
      projectIdentifier: redmineProjects.identifier,
      // Join with activity details
      activityName: redmineActivities.name,
    })
    .from(redmineTimeEntries)
    .leftJoin(redmineUsers, eq(redmineTimeEntries.userId, redmineUsers.id))
    .leftJoin(redmineProjects, eq(redmineTimeEntries.projectId, redmineProjects.id))
    .leftJoin(redmineActivities, eq(redmineTimeEntries.activityId, redmineActivities.id));

    // Apply filters
    const conditions = [];
    
    if (filters.userId && filters.userId !== 'all') {
      conditions.push(eq(redmineTimeEntries.userId, parseInt(filters.userId)));
    }
    
    if (filters.projectId && filters.projectId !== 'all') {
      conditions.push(eq(redmineTimeEntries.projectId, parseInt(filters.projectId)));
    }
    
    if (filters.activityId && filters.activityId !== 'all') {
      conditions.push(eq(redmineTimeEntries.activityId, parseInt(filters.activityId)));
    }
    
    if (filters.startDate) {
      conditions.push(gte(redmineTimeEntries.spentOn, new Date(filters.startDate)));
    }
    
    if (filters.endDate) {
      conditions.push(lte(redmineTimeEntries.spentOn, new Date(filters.endDate)));
    }

    if (conditions.length > 0) {
      // @ts-ignore - Drizzle MySQL type inference issue
      query = query.where(and(...conditions));
    }

    return await query.orderBy(desc(redmineTimeEntries.spentOn));
  }

  // Issues operations
  async getIssues(filters: {
    userId?: string;
    projectId?: string;
    statusId?: string;
    assignedToId?: string;
  } = {}) {
    let query = mysqlDb.select({
      id: redmineIssues.id,
      subject: redmineIssues.subject,
      description: redmineIssues.description,
      statusId: redmineIssues.statusId,
      priorityId: redmineIssues.priorityId,
      assignedToId: redmineIssues.assignedToId,
      authorId: redmineIssues.authorId,
      projectId: redmineIssues.projectId,
      trackerId: redmineIssues.trackerId,
      createdOn: redmineIssues.createdOn,
      updatedOn: redmineIssues.updatedOn,
      startDate: redmineIssues.startDate,
      dueDate: redmineIssues.dueDate,
      estimatedHours: redmineIssues.estimatedHours,
      doneRatio: redmineIssues.doneRatio,
      // Join with project details
      projectName: redmineProjects.name,
      // Join with assigned user details
      assignedUserLogin: redmineUsers.login,
      assignedUserFirstname: redmineUsers.firstname,
      assignedUserLastname: redmineUsers.lastname,
    })
    .from(redmineIssues)
    .leftJoin(redmineProjects, eq(redmineIssues.projectId, redmineProjects.id))
    .leftJoin(redmineUsers, eq(redmineIssues.assignedToId, redmineUsers.id));

    // Apply filters
    const conditions = [];
    
    if (filters.userId && filters.userId !== 'all') {
      conditions.push(eq(redmineIssues.assignedToId, parseInt(filters.userId)));
    }
    
    if (filters.projectId && filters.projectId !== 'all') {
      conditions.push(eq(redmineIssues.projectId, parseInt(filters.projectId)));
    }
    
    if (filters.statusId && filters.statusId !== 'all') {
      conditions.push(eq(redmineIssues.statusId, parseInt(filters.statusId)));
    }

    if (conditions.length > 0) {
      // @ts-ignore - Drizzle MySQL type inference issue
      query = query.where(and(...conditions));
    }

    return await query.orderBy(desc(redmineIssues.updatedOn));
  }

  // Activities/Enumerations operations
  async getActivities() {
    return await mysqlDb.select().from(redmineActivities)
      .where(and(
        eq(redmineActivities.type, 'TimeEntryActivity'),
        eq(redmineActivities.active, 1)
      ))
      .orderBy(asc(redmineActivities.position));
  }

  async getActivityById(id: number) {
    const result = await mysqlDb.select().from(redmineActivities)
      .where(eq(redmineActivities.id, id))
      .limit(1);
    return result[0];
  }

  // Analytics methods
  async getWorkingHoursAnalysis(filters: any) {
    const timeEntries = await this.getTimeEntries(filters);
    
    let totalHours = 0;
    const dailyHours: Record<string, number> = {};
    
    for (const entry of timeEntries) {
      totalHours += entry.hours || 0;
      const dateStr = entry.spentOn?.toString().split('T')[0] || '';
      dailyHours[dateStr] = (dailyHours[dateStr] || 0) + (entry.hours || 0);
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
      } else {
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
    
    for (const entry of timeEntries) {
      const activityName = entry.activityName || 'Unknown';
      if (!activityMap[activityName]) {
        activityMap[activityName] = { name: activityName, hours: 0, count: 0 };
      }
      activityMap[activityName].hours += entry.hours || 0;
      activityMap[activityName].count += 1;
    }

    return Object.values(activityMap).map(activity => ({
      name: activity.name,
      hours: activity.hours,
      percentage: timeEntries.length > 0 ? (activity.count / timeEntries.length) * 100 : 0
    }));
  }
}

export const mysqlStorage = new MySQLStorage();