import { 
  users, 
  projects, 
  activities, 
  timeEntries,
  type User, 
  type InsertUser,
  type Project,
  type InsertProject,
  type Activity,
  type InsertActivity,
  type TimeEntry,
  type InsertTimeEntry,
  type TimeEntryWithDetails,
  type MetricsSummary,
  type WorkingHoursAnalysis,
  type ActivityBreakdown,
  type TeamMeetingAnalysis,
  type ProjectWorkingHours
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Project operations
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  getAllProjects(): Promise<Project[]>;

  // Activity operations
  getActivity(id: number): Promise<Activity | undefined>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  getAllActivities(): Promise<Activity[]>;

  // Time entry operations
  getTimeEntry(id: number): Promise<TimeEntry | undefined>;
  createTimeEntry(timeEntry: InsertTimeEntry): Promise<TimeEntry>;
  getAllTimeEntries(): Promise<TimeEntry[]>;
  getTimeEntriesWithDetails(filters?: {
    userId?: number;
    projectId?: number;
    activityId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<TimeEntryWithDetails[]>;

  // Analytics operations
  getMetricsSummary(filters?: {
    userId?: number;
    projectId?: number;
    activityId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<MetricsSummary>;
  
  getWorkingHoursAnalysis(filters?: {
    userId?: number;
    projectId?: number;
    activityId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<WorkingHoursAnalysis>;

  getActivityBreakdown(filters?: {
    userId?: number;
    projectId?: number;
    activityId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<ActivityBreakdown[]>;

  getTeamMeetingAnalysis(filters?: {
    userId?: number;
    projectId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<TeamMeetingAnalysis>;

  getProjectWorkingHours(filters?: {
    userId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<ProjectWorkingHours>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private projects: Map<number, Project>;
  private activities: Map<number, Activity>;
  private timeEntries: Map<number, TimeEntry>;
  private currentUserId: number;
  private currentProjectId: number;
  private currentActivityId: number;
  private currentTimeEntryId: number;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.activities = new Map();
    this.timeEntries = new Map();
    this.currentUserId = 1;
    this.currentProjectId = 1;
    this.currentActivityId = 1;
    this.currentTimeEntryId = 1;

    // No sample data - only real Redmine data will be loaded
  }

  private async initializeSampleData() {
    // No sample data - system will only use live Redmine data
    console.log('Sample data initialization disabled - using live Redmine data only');

    // All sample data removed - system uses only live Redmine data
    return;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || 'manager',
      redmineId: insertUser.redmineId || null,
      redmineLogin: insertUser.redmineLogin || null,
      isActive: insertUser.isActive !== undefined ? insertUser.isActive : true,
      assignedBy: insertUser.assignedBy || null,
      createdAt: insertUser.createdAt || new Date(),
      updatedAt: insertUser.updatedAt || new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getProject(id: number): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = this.currentProjectId++;
    const project: Project = { 
      id,
      name: insertProject.name,
      description: insertProject.description ?? null,
      redmineId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: null,
      status: 'active',
      identifier: null,
    };
    this.projects.set(id, project);
    return project;
  }

  async getAllProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async getActivity(id: number): Promise<Activity | undefined> {
    return this.activities.get(id);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = this.currentActivityId++;
    const activity: Activity = { ...insertActivity, id };
    this.activities.set(id, activity);
    return activity;
  }

  async getAllActivities(): Promise<Activity[]> {
    return Array.from(this.activities.values());
  }

  async getTimeEntry(id: number): Promise<TimeEntry | undefined> {
    return this.timeEntries.get(id);
  }

  async createTimeEntry(insertTimeEntry: InsertTimeEntry): Promise<TimeEntry> {
    // Check for existing entry with same redmineId to prevent duplicates
    if (insertTimeEntry.redmineId) {
      const existingEntry = Array.from(this.timeEntries.values()).find(
        entry => entry.redmineId === insertTimeEntry.redmineId
      );
      if (existingEntry) {
        return existingEntry;
      }
    }

    const id = this.currentTimeEntryId++;
    const timeEntry: TimeEntry = { 
      id,
      userId: insertTimeEntry.userId,
      projectId: insertTimeEntry.projectId,
      activityId: insertTimeEntry.activityId,
      hours: insertTimeEntry.hours,
      date: insertTimeEntry.date,
      status: insertTimeEntry.status,
      description: insertTimeEntry.description ?? null,
      redmineId: insertTimeEntry.redmineId ?? null
    };
    this.timeEntries.set(id, timeEntry);
    return timeEntry;
  }

  async getAllTimeEntries(): Promise<TimeEntry[]> {
    return Array.from(this.timeEntries.values());
  }

  async clearAllData(): Promise<void> {
    this.users.clear();
    this.projects.clear();
    this.activities.clear();
    this.timeEntries.clear();
    this.currentUserId = 1;
    this.currentProjectId = 1;
    this.currentActivityId = 1;
    this.currentTimeEntryId = 1;
  }

  async getTimeEntriesWithDetails(filters?: {
    userId?: number;
    projectId?: number;
    activityId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<TimeEntryWithDetails[]> {
    let entries = Array.from(this.timeEntries.values());

    if (filters) {
      if (filters.userId) {
        entries = entries.filter(entry => entry.userId === filters.userId);
      }
      if (filters.projectId) {
        entries = entries.filter(entry => entry.projectId === filters.projectId);
      }
      if (filters.activityId) {
        entries = entries.filter(entry => entry.activityId === filters.activityId);
      }
      if (filters.startDate) {
        entries = entries.filter(entry => new Date(entry.date) >= filters.startDate!);
      }
      if (filters.endDate) {
        entries = entries.filter(entry => new Date(entry.date) <= filters.endDate!);
      }
    }

    return entries.map(entry => ({
      ...entry,
      user: this.users.get(entry.userId)!,
      project: this.projects.get(entry.projectId)!,
      activity: this.activities.get(entry.activityId)!,
    }));
  }

  async getMetricsSummary(filters?: {
    userId?: number;
    projectId?: number;
    activityId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<MetricsSummary> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    const totalHours = entries.reduce((sum, entry) => sum + parseFloat(entry.hours), 0);
    const totalEntries = entries.length;
    
    // Calculate daily hours for each unique date
    const dailyHours = new Map<string, number>();
    entries.forEach(entry => {
      const dateStr = entry.date.toISOString().split('T')[0];
      const current = dailyHours.get(dateStr) || 0;
      dailyHours.set(dateStr, current + parseFloat(entry.hours));
    });

    const dailyHoursArray = Array.from(dailyHours.values());
    const avgDailyHours = dailyHoursArray.length > 0 
      ? dailyHoursArray.reduce((sum, hours) => sum + hours, 0) / dailyHoursArray.length 
      : 0;

    // Calculate optimal hours percentage (7.5-8.5 hours)
    const optimalDays = dailyHoursArray.filter(hours => hours >= 7.5 && hours <= 8.5).length;
    const optimalHoursPercentage = dailyHoursArray.length > 0 
      ? (optimalDays / dailyHoursArray.length) * 100 
      : 0;

    // Calculate overworked days percentage (>8.5 hours)
    const overworkedDays = dailyHoursArray.filter(hours => hours > 8.5).length;
    const overworkedDaysPercentage = dailyHoursArray.length > 0 
      ? (overworkedDays / dailyHoursArray.length) * 100 
      : 0;

    return {
      avgDailyHours,
      optimalHoursPercentage,
      overworkedDaysPercentage,
      totalHours,
      totalEntries,
      activeProjects: 0,
      taskEfficiency: 0,
      collaborationScore: 0,
      weeklyProductivity: 0,
    };
  }

  async getWorkingHoursAnalysis(filters?: {
    userId?: number;
    projectId?: number;
    activityId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<WorkingHoursAnalysis> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    // Calculate daily hours for each unique date
    const dailyHours = new Map<string, number>();
    entries.forEach(entry => {
      const dateStr = entry.date.toISOString().split('T')[0];
      const current = dailyHours.get(dateStr) || 0;
      dailyHours.set(dateStr, current + parseFloat(entry.hours));
    });

    const dailyHoursArray = Array.from(dailyHours.values());
    
    const optimalHours = dailyHoursArray.filter(hours => hours >= 7.5 && hours <= 8.5).length;
    const overworkedHours = dailyHoursArray.filter(hours => hours > 8.5).length;
    const underutilizedHours = dailyHoursArray.filter(hours => hours < 7.5).length;
    
    const total = dailyHoursArray.length || 1;
    
    return {
      optimalHours,
      overworkedHours,
      underutilizedHours,
      optimalPercentage: (optimalHours / total) * 100,
      overworkedPercentage: (overworkedHours / total) * 100,
      underutilizedPercentage: (underutilizedHours / total) * 100,
    };
  }

  async getActivityBreakdown(filters?: {
    userId?: number;
    projectId?: number;
    activityId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<ActivityBreakdown[]> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    const categoryMap = new Map<string, { hours: number; activities: Set<string> }>();
    
    entries.forEach(entry => {
      const category = entry.activity.category;
      const hours = parseFloat(entry.hours);
      
      if (!categoryMap.has(category)) {
        categoryMap.set(category, { hours: 0, activities: new Set() });
      }
      
      const categoryData = categoryMap.get(category)!;
      categoryData.hours += hours;
      categoryData.activities.add(entry.activity.name);
    });
    
    const totalHours = Array.from(categoryMap.values()).reduce((sum, cat) => sum + cat.hours, 0);
    
    return Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      hours: data.hours,
      percentage: totalHours > 0 ? (data.hours / totalHours) * 100 : 0,
      keyActivities: Array.from(data.activities).slice(0, 5),
    }));
  }

  async getTeamMeetingAnalysis(filters?: {
    userId?: number;
    projectId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<TeamMeetingAnalysis> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    const meetingEntries = entries.filter(entry => entry.activity.category === 'Meetings');
    const totalMeetingHours = meetingEntries.reduce((sum, entry) => sum + parseFloat(entry.hours), 0);
    
    const meetingTypeMap = new Map<string, number>();
    meetingEntries.forEach(entry => {
      const activityName = entry.activity.name;
      const hours = parseFloat(entry.hours);
      meetingTypeMap.set(activityName, (meetingTypeMap.get(activityName) || 0) + hours);
    });
    
    const meetingTypes = Array.from(meetingTypeMap.entries())
      .map(([name, hours]) => ({ name, hours }))
      .sort((a, b) => b.hours - a.hours);
    
    return {
      totalMeetingHours,
      meetingTypes,
    };
  }

  async getProjectWorkingHours(filters?: {
    userId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<ProjectWorkingHours> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    const projectMap = new Map<number, number>();
    entries.forEach(entry => {
      const projectId = entry.projectId;
      const hours = parseFloat(entry.hours);
      projectMap.set(projectId, (projectMap.get(projectId) || 0) + hours);
    });
    
    const totalProjectHours = Array.from(projectMap.values()).reduce((sum, hours) => sum + hours, 0);
    
    const projects = Array.from(projectMap.entries())
      .map(([id, hours]) => ({
        id,
        name: this.projects.get(id)?.name || 'Unknown',
        hours,
        percentage: totalProjectHours > 0 ? (hours / totalProjectHours) * 100 : 0,
        rank: 0,
      }))
      .sort((a, b) => b.hours - a.hours)
      .map((project, index) => ({ ...project, rank: index + 1 }));
    
    return {
      totalProjectHours,
      projects,
    };
  }
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        redmineId: insertUser.redmineId ?? null,
        redmineLogin: insertUser.redmineLogin ?? null,
        isActive: insertUser.isActive ?? true,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.isActive, true));
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db
      .insert(projects)
      .values({
        ...insertProject,
        redmineId: insertProject.redmineId ?? null,
        parentId: insertProject.parentId ?? null,
        status: insertProject.status ?? "active",
        identifier: insertProject.identifier ?? null,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return project;
  }

  async getAllProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async getActivity(id: number): Promise<Activity | undefined> {
    const [activity] = await db.select().from(activities).where(eq(activities.id, id));
    return activity || undefined;
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const [activity] = await db
      .insert(activities)
      .values(insertActivity)
      .returning();
    return activity;
  }

  async getAllActivities(): Promise<Activity[]> {
    return await db.select().from(activities);
  }

  async getTimeEntry(id: number): Promise<TimeEntry | undefined> {
    const [entry] = await db.select().from(timeEntries).where(eq(timeEntries.id, id));
    return entry || undefined;
  }

  async createTimeEntry(insertTimeEntry: InsertTimeEntry): Promise<TimeEntry> {
    const [entry] = await db
      .insert(timeEntries)
      .values({
        ...insertTimeEntry,
        description: insertTimeEntry.description ?? null,
        redmineId: insertTimeEntry.redmineId ?? null
      })
      .returning();
    return entry;
  }

  async getAllTimeEntries(): Promise<TimeEntry[]> {
    return await db.select().from(timeEntries).orderBy(desc(timeEntries.date));
  }

  async getTimeEntriesWithDetails(filters?: {
    userId?: number;
    projectId?: number;
    activityId?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<TimeEntryWithDetails[]> {
    let query = db
      .select({
        timeEntry: timeEntries,
        user: users,
        project: projects,
        activity: activities,
      })
      .from(timeEntries)
      .leftJoin(users, eq(timeEntries.userId, users.id))
      .leftJoin(projects, eq(timeEntries.projectId, projects.id))
      .leftJoin(activities, eq(timeEntries.activityId, activities.id));

    const conditions = [];
    if (filters?.userId) conditions.push(eq(timeEntries.userId, filters.userId));
    if (filters?.projectId) conditions.push(eq(timeEntries.projectId, filters.projectId));
    if (filters?.activityId) conditions.push(eq(timeEntries.activityId, filters.activityId));
    if (filters?.startDate) conditions.push(gte(timeEntries.date, filters.startDate));
    if (filters?.endDate) conditions.push(lte(timeEntries.date, filters.endDate));

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    const results = await query.orderBy(desc(timeEntries.date));
    
    return results.map(result => ({
      ...result.timeEntry,
      user: result.user!,
      project: result.project!,
      activity: result.activity!,
    }));
  }

  // Analytics methods remain the same as MemStorage for now
  async getMetricsSummary(filters?: any): Promise<MetricsSummary> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    const totalHours = entries.reduce((sum, entry) => sum + parseFloat(entry.hours), 0);
    const totalEntries = entries.length;
    
    const dailyHours = new Map<string, number>();
    entries.forEach(entry => {
      const dateStr = entry.date.toISOString().split('T')[0];
      const current = dailyHours.get(dateStr) || 0;
      dailyHours.set(dateStr, current + parseFloat(entry.hours));
    });

    const dailyHoursArray = Array.from(dailyHours.values());
    const avgDailyHours = dailyHoursArray.length > 0 
      ? dailyHoursArray.reduce((sum, hours) => sum + hours, 0) / dailyHoursArray.length 
      : 0;

    const optimalDays = dailyHoursArray.filter(hours => hours >= 7.5 && hours <= 8.5).length;
    const optimalHoursPercentage = dailyHoursArray.length > 0 
      ? (optimalDays / dailyHoursArray.length) * 100 
      : 0;

    const overworkedDays = dailyHoursArray.filter(hours => hours > 8.5).length;
    const overworkedDaysPercentage = dailyHoursArray.length > 0 
      ? (overworkedDays / dailyHoursArray.length) * 100 
      : 0;

    return {
      avgDailyHours,
      optimalHoursPercentage,
      overworkedDaysPercentage,
      totalHours,
      totalEntries,
      activeProjects: 0,
      taskEfficiency: 0,
      collaborationScore: 0,
      weeklyProductivity: 0,
    };
  }

  async getWorkingHoursAnalysis(filters?: any): Promise<WorkingHoursAnalysis> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    const dailyHours = new Map<string, number>();
    entries.forEach(entry => {
      const dateStr = entry.date.toISOString().split('T')[0];
      const current = dailyHours.get(dateStr) || 0;
      dailyHours.set(dateStr, current + parseFloat(entry.hours));
    });

    const dailyHoursArray = Array.from(dailyHours.values());
    
    const optimalHours = dailyHoursArray.filter(hours => hours >= 7.5 && hours <= 8.5).length;
    const overworkedHours = dailyHoursArray.filter(hours => hours > 8.5).length;
    const underutilizedHours = dailyHoursArray.filter(hours => hours < 7.5).length;
    
    const total = dailyHoursArray.length || 1;
    
    return {
      optimalHours,
      overworkedHours,
      underutilizedHours,
      optimalPercentage: (optimalHours / total) * 100,
      overworkedPercentage: (overworkedHours / total) * 100,
      underutilizedPercentage: (underutilizedHours / total) * 100,
    };
  }

  async getActivityBreakdown(filters?: any): Promise<ActivityBreakdown[]> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    const categoryMap = new Map<string, { hours: number; activities: Set<string> }>();
    
    entries.forEach(entry => {
      const category = entry.activity.category;
      const hours = parseFloat(entry.hours);
      
      if (!categoryMap.has(category)) {
        categoryMap.set(category, { hours: 0, activities: new Set() });
      }
      
      const categoryData = categoryMap.get(category)!;
      categoryData.hours += hours;
      categoryData.activities.add(entry.activity.name);
    });
    
    const totalHours = Array.from(categoryMap.values()).reduce((sum, cat) => sum + cat.hours, 0);
    
    return Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      hours: data.hours,
      percentage: totalHours > 0 ? (data.hours / totalHours) * 100 : 0,
      keyActivities: Array.from(data.activities).slice(0, 5),
    }));
  }

  async getTeamMeetingAnalysis(filters?: any): Promise<TeamMeetingAnalysis> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    const meetingEntries = entries.filter(entry => entry.activity.category === 'Meetings');
    const totalMeetingHours = meetingEntries.reduce((sum, entry) => sum + parseFloat(entry.hours), 0);
    
    const meetingTypeMap = new Map<string, number>();
    meetingEntries.forEach(entry => {
      const activityName = entry.activity.name;
      const hours = parseFloat(entry.hours);
      meetingTypeMap.set(activityName, (meetingTypeMap.get(activityName) || 0) + hours);
    });
    
    const meetingTypes = Array.from(meetingTypeMap.entries())
      .map(([name, hours]) => ({ name, hours }))
      .sort((a, b) => b.hours - a.hours);
    
    return {
      totalMeetingHours,
      meetingTypes,
    };
  }

  async getProjectWorkingHours(filters?: any): Promise<ProjectWorkingHours> {
    const entries = await this.getTimeEntriesWithDetails(filters);
    
    const projectMap = new Map<number, number>();
    entries.forEach(entry => {
      const projectId = entry.projectId;
      const hours = parseFloat(entry.hours);
      projectMap.set(projectId, (projectMap.get(projectId) || 0) + hours);
    });
    
    const totalProjectHours = Array.from(projectMap.values()).reduce((sum, hours) => sum + hours, 0);
    
    const projects = Array.from(projectMap.entries())
      .map(([id, hours]) => ({
        id,
        name: entries.find(e => e.projectId === id)?.project.name || 'Unknown',
        hours,
        percentage: totalProjectHours > 0 ? (hours / totalProjectHours) * 100 : 0,
        rank: 0,
      }))
      .sort((a, b) => b.hours - a.hours)
      .map((project, index) => ({ ...project, rank: index + 1 }));
    
    return {
      totalProjectHours,
      projects,
    };
  }
}

// Use MemStorage for now until database schema is properly migrated
export const storage = new MemStorage();
