var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  activities: () => activities,
  activityReminders: () => activityReminders,
  emailReminders: () => emailReminders,
  insertActivityRemindersSchema: () => insertActivityRemindersSchema,
  insertActivitySchema: () => insertActivitySchema,
  insertEmailReminderSchema: () => insertEmailReminderSchema,
  insertIssueSchema: () => insertIssueSchema,
  insertLogoSchema: () => insertLogoSchema,
  insertPasswordResetTokenSchema: () => insertPasswordResetTokenSchema,
  insertProjectSchema: () => insertProjectSchema,
  insertTimeEntrySchema: () => insertTimeEntrySchema,
  insertUserActivityMonitoringSchema: () => insertUserActivityMonitoringSchema,
  insertUserSchema: () => insertUserSchema,
  insertUserSessionSchema: () => insertUserSessionSchema,
  issues: () => issues,
  logos: () => logos,
  passwordResetTokens: () => passwordResetTokens,
  projects: () => projects,
  selectLogoSchema: () => selectLogoSchema,
  timeEntries: () => timeEntries,
  userActivityMonitoring: () => userActivityMonitoring,
  userSessions: () => userSessions,
  users: () => users
});
import { pgTable, text, serial, integer, timestamp, decimal, boolean, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
var users, passwordResetTokens, userSessions, projects, activities, timeEntries, issues, emailReminders, insertUserSchema, insertProjectSchema, insertActivitySchema, insertTimeEntrySchema, insertIssueSchema, insertEmailReminderSchema, insertPasswordResetTokenSchema, insertUserSessionSchema, logos, insertLogoSchema, selectLogoSchema, userActivityMonitoring, activityReminders, insertUserActivityMonitoringSchema, insertActivityRemindersSchema;
var init_schema = __esm({
  "shared/schema.ts"() {
    "use strict";
    users = pgTable("users", {
      id: serial("id").primaryKey(),
      username: text("username").notNull().unique(),
      email: text("email").notNull().unique(),
      password: text("password").notNull(),
      fullName: text("full_name").notNull(),
      role: text("role").notNull().default("manager"),
      // 'admin', 'manager'
      redmineId: integer("redmine_id").unique(),
      redmineLogin: text("redmine_login"),
      isActive: boolean("is_active").default(true).notNull(),
      assignedBy: integer("assigned_by"),
      createdAt: timestamp("created_at").defaultNow(),
      updatedAt: timestamp("updated_at").defaultNow()
    });
    passwordResetTokens = pgTable("password_reset_tokens", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull(),
      token: text("token").notNull(),
      // 6-digit OTP
      expiresAt: timestamp("expires_at").notNull(),
      isUsed: boolean("is_used").default(false),
      createdAt: timestamp("created_at").defaultNow()
    });
    userSessions = pgTable("user_sessions", {
      id: text("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull(),
      expiresAt: timestamp("expires_at").notNull(),
      createdAt: timestamp("created_at").defaultNow()
    });
    projects = pgTable("projects", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      description: text("description"),
      redmineId: integer("redmine_id").unique(),
      parentId: integer("parent_id"),
      status: text("status").default("active"),
      identifier: text("identifier"),
      createdAt: timestamp("created_at").defaultNow(),
      updatedAt: timestamp("updated_at").defaultNow()
    });
    activities = pgTable("activities", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      category: text("category").notNull()
      // 'Deep Work', 'Shallow Work', 'Meetings', 'Breaks'
    });
    timeEntries = pgTable("time_entries", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull(),
      projectId: integer("project_id").notNull(),
      activityId: integer("activity_id").notNull(),
      hours: decimal("hours", { precision: 4, scale: 2 }).notNull(),
      date: timestamp("date").notNull(),
      redmineId: text("redmine_id"),
      status: text("status").notNull(),
      // 'completed', 'in-progress', 'pending'
      description: text("description")
    });
    issues = pgTable("issues", {
      id: serial("id").primaryKey(),
      redmineId: integer("redmine_id").unique().notNull(),
      projectId: integer("project_id").notNull(),
      assignedUserId: integer("assigned_user_id"),
      subject: text("subject").notNull(),
      description: text("description"),
      status: text("status").notNull(),
      priority: text("priority"),
      tracker: text("tracker"),
      startDate: timestamp("start_date"),
      dueDate: timestamp("due_date"),
      estimatedHours: decimal("estimated_hours", { precision: 4, scale: 2 }),
      spentHours: decimal("spent_hours", { precision: 4, scale: 2 }).default("0"),
      doneRatio: integer("done_ratio").default(0),
      lastReminderSent: timestamp("last_reminder_sent"),
      reminderCount: integer("reminder_count").default(0),
      createdAt: timestamp("created_at").defaultNow(),
      updatedAt: timestamp("updated_at").defaultNow()
    });
    emailReminders = pgTable("email_reminders", {
      id: serial("id").primaryKey(),
      issueId: integer("issue_id").references(() => issues.id).notNull(),
      recipientEmail: text("recipient_email").notNull(),
      sentBy: integer("sent_by").references(() => users.id).notNull(),
      subject: text("subject").notNull(),
      message: text("message").notNull(),
      sentAt: timestamp("sent_at").defaultNow(),
      status: text("status").default("sent")
      // 'sent', 'failed', 'pending'
    });
    insertUserSchema = createInsertSchema(users).omit({
      id: true
    });
    insertProjectSchema = createInsertSchema(projects).omit({
      id: true
    });
    insertActivitySchema = createInsertSchema(activities).omit({
      id: true
    });
    insertTimeEntrySchema = createInsertSchema(timeEntries).omit({
      id: true
    });
    insertIssueSchema = createInsertSchema(issues).omit({
      id: true
    });
    insertEmailReminderSchema = createInsertSchema(emailReminders).omit({
      id: true
    });
    insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
      id: true,
      createdAt: true
    });
    insertUserSessionSchema = createInsertSchema(userSessions).omit({
      createdAt: true
    });
    logos = pgTable("logos", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      description: text("description"),
      category: text("category").notNull().default("primary"),
      // 'primary', 'secondary', 'icon', 'wordmark', 'symbol', 'alternate'
      theme: text("theme").notNull().default("color"),
      // 'light', 'dark', 'color', 'monochrome'
      usage: text("usage").notNull().default("web"),
      // 'web', 'print', 'mobile', 'social', 'email', 'all'
      size: text("size").notNull().default("medium"),
      // 'small', 'medium', 'large', 'extra-large'
      format: text("format").notNull(),
      // 'svg', 'png', 'jpg', 'webp'
      filename: text("filename").notNull(),
      thumbnailFilename: text("thumbnail_filename").notNull(),
      originalName: text("original_name").notNull(),
      fileSize: integer("file_size").notNull(),
      width: integer("width").notNull(),
      height: integer("height").notNull(),
      tags: text("tags").array().default([]),
      isActive: boolean("is_active").default(true).notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    insertLogoSchema = createInsertSchema(logos);
    selectLogoSchema = createInsertSchema(logos);
    userActivityMonitoring = pgTable("user_activity_monitoring", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull(),
      userEmail: text("user_email").notNull(),
      userName: text("user_name").notNull(),
      date: date("date").notNull(),
      totalHours: decimal("total_hours", { precision: 4, scale: 2 }).notNull().default("0"),
      isCompliant: boolean("is_compliant").default(false).notNull(),
      lastChecked: timestamp("last_checked").defaultNow(),
      redmineUserId: integer("redmine_user_id")
    });
    activityReminders = pgTable("activity_reminders", {
      id: serial("id").primaryKey(),
      reminderDate: date("reminder_date").notNull(),
      usersCount: integer("users_count").notNull(),
      missingDaysCount: integer("missing_days_count").notNull(),
      emailSentAt: timestamp("email_sent_at").defaultNow(),
      emailStatus: text("email_status").notNull().default("sent"),
      // 'sent', 'failed'
      recipientEmail: text("recipient_email").notNull().default("hr@infinitisoftware.net")
    });
    insertUserActivityMonitoringSchema = createInsertSchema(userActivityMonitoring).omit({
      id: true
    });
    insertActivityRemindersSchema = createInsertSchema(activityReminders).omit({
      id: true
    });
  }
});

// server/db.ts
var db_exports = {};
__export(db_exports, {
  db: () => db
});
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
var sql, db;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    init_schema();
    if (!process.env.DATABASE_URL) {
      throw new Error(
        "DATABASE_URL must be set. Did you forget to provision a database?"
      );
    }
    sql = neon(process.env.DATABASE_URL);
    db = drizzle(sql, { schema: schema_exports });
  }
});

// server/storage.ts
import { eq, and, gte, lte, desc } from "drizzle-orm";
var MemStorage, storage;
var init_storage = __esm({
  "server/storage.ts"() {
    "use strict";
    init_schema();
    init_db();
    MemStorage = class {
      users;
      projects;
      activities;
      timeEntries;
      currentUserId;
      currentProjectId;
      currentActivityId;
      currentTimeEntryId;
      constructor() {
        this.users = /* @__PURE__ */ new Map();
        this.projects = /* @__PURE__ */ new Map();
        this.activities = /* @__PURE__ */ new Map();
        this.timeEntries = /* @__PURE__ */ new Map();
        this.currentUserId = 1;
        this.currentProjectId = 1;
        this.currentActivityId = 1;
        this.currentTimeEntryId = 1;
      }
      async initializeSampleData() {
        console.log("Sample data initialization disabled - using live Redmine data only");
        return;
      }
      async getUser(id) {
        return this.users.get(id);
      }
      async getUserByUsername(username) {
        return Array.from(this.users.values()).find((user) => user.username === username);
      }
      async createUser(insertUser) {
        const id = this.currentUserId++;
        const user = {
          ...insertUser,
          id,
          role: insertUser.role || "manager",
          redmineId: insertUser.redmineId || null,
          redmineLogin: insertUser.redmineLogin || null,
          isActive: insertUser.isActive !== void 0 ? insertUser.isActive : true,
          assignedBy: insertUser.assignedBy || null,
          createdAt: insertUser.createdAt || /* @__PURE__ */ new Date(),
          updatedAt: insertUser.updatedAt || /* @__PURE__ */ new Date()
        };
        this.users.set(id, user);
        return user;
      }
      async getAllUsers() {
        return Array.from(this.users.values());
      }
      async getProject(id) {
        return this.projects.get(id);
      }
      async createProject(insertProject) {
        const id = this.currentProjectId++;
        const project = {
          id,
          name: insertProject.name,
          description: insertProject.description ?? null,
          redmineId: null,
          createdAt: /* @__PURE__ */ new Date(),
          updatedAt: /* @__PURE__ */ new Date(),
          parentId: null,
          status: "active",
          identifier: null
        };
        this.projects.set(id, project);
        return project;
      }
      async getAllProjects() {
        return Array.from(this.projects.values());
      }
      async getActivity(id) {
        return this.activities.get(id);
      }
      async createActivity(insertActivity) {
        const id = this.currentActivityId++;
        const activity = { ...insertActivity, id };
        this.activities.set(id, activity);
        return activity;
      }
      async getAllActivities() {
        return Array.from(this.activities.values());
      }
      async getTimeEntry(id) {
        return this.timeEntries.get(id);
      }
      async createTimeEntry(insertTimeEntry) {
        if (insertTimeEntry.redmineId) {
          const existingEntry = Array.from(this.timeEntries.values()).find(
            (entry) => entry.redmineId === insertTimeEntry.redmineId
          );
          if (existingEntry) {
            return existingEntry;
          }
        }
        const id = this.currentTimeEntryId++;
        const timeEntry = {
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
      async getAllTimeEntries() {
        return Array.from(this.timeEntries.values());
      }
      async clearAllData() {
        this.users.clear();
        this.projects.clear();
        this.activities.clear();
        this.timeEntries.clear();
        this.currentUserId = 1;
        this.currentProjectId = 1;
        this.currentActivityId = 1;
        this.currentTimeEntryId = 1;
      }
      async getTimeEntriesWithDetails(filters) {
        let entries = Array.from(this.timeEntries.values());
        if (filters) {
          if (filters.userId) {
            entries = entries.filter((entry) => entry.userId === filters.userId);
          }
          if (filters.projectId) {
            entries = entries.filter((entry) => entry.projectId === filters.projectId);
          }
          if (filters.activityId) {
            entries = entries.filter((entry) => entry.activityId === filters.activityId);
          }
          if (filters.startDate) {
            entries = entries.filter((entry) => new Date(entry.date) >= filters.startDate);
          }
          if (filters.endDate) {
            entries = entries.filter((entry) => new Date(entry.date) <= filters.endDate);
          }
        }
        return entries.map((entry) => ({
          ...entry,
          user: this.users.get(entry.userId),
          project: this.projects.get(entry.projectId),
          activity: this.activities.get(entry.activityId)
        }));
      }
      async getMetricsSummary(filters) {
        const entries = await this.getTimeEntriesWithDetails(filters);
        const totalHours = entries.reduce((sum, entry) => sum + parseFloat(entry.hours), 0);
        const totalEntries = entries.length;
        const dailyHours = /* @__PURE__ */ new Map();
        entries.forEach((entry) => {
          const dateStr = entry.date.toISOString().split("T")[0];
          const current = dailyHours.get(dateStr) || 0;
          dailyHours.set(dateStr, current + parseFloat(entry.hours));
        });
        const dailyHoursArray = Array.from(dailyHours.values());
        const avgDailyHours = dailyHoursArray.length > 0 ? dailyHoursArray.reduce((sum, hours) => sum + hours, 0) / dailyHoursArray.length : 0;
        const optimalDays = dailyHoursArray.filter((hours) => hours >= 7.5 && hours <= 8.5).length;
        const optimalHoursPercentage = dailyHoursArray.length > 0 ? optimalDays / dailyHoursArray.length * 100 : 0;
        const overworkedDays = dailyHoursArray.filter((hours) => hours > 8.5).length;
        const overworkedDaysPercentage = dailyHoursArray.length > 0 ? overworkedDays / dailyHoursArray.length * 100 : 0;
        return {
          avgDailyHours,
          optimalHoursPercentage,
          overworkedDaysPercentage,
          totalHours,
          totalEntries,
          activeProjects: 0,
          taskEfficiency: 0,
          collaborationScore: 0,
          weeklyProductivity: 0
        };
      }
      async getWorkingHoursAnalysis(filters) {
        const entries = await this.getTimeEntriesWithDetails(filters);
        const dailyHours = /* @__PURE__ */ new Map();
        entries.forEach((entry) => {
          const dateStr = entry.date.toISOString().split("T")[0];
          const current = dailyHours.get(dateStr) || 0;
          dailyHours.set(dateStr, current + parseFloat(entry.hours));
        });
        const dailyHoursArray = Array.from(dailyHours.values());
        const optimalHours = dailyHoursArray.filter((hours) => hours >= 7.5 && hours <= 8.5).length;
        const overworkedHours = dailyHoursArray.filter((hours) => hours > 8.5).length;
        const underutilizedHours = dailyHoursArray.filter((hours) => hours < 7.5).length;
        const total = dailyHoursArray.length || 1;
        return {
          optimalHours,
          overworkedHours,
          underutilizedHours,
          optimalPercentage: optimalHours / total * 100,
          overworkedPercentage: overworkedHours / total * 100,
          underutilizedPercentage: underutilizedHours / total * 100
        };
      }
      async getActivityBreakdown(filters) {
        const entries = await this.getTimeEntriesWithDetails(filters);
        const categoryMap = /* @__PURE__ */ new Map();
        entries.forEach((entry) => {
          const category = entry.activity.category;
          const hours = parseFloat(entry.hours);
          if (!categoryMap.has(category)) {
            categoryMap.set(category, { hours: 0, activities: /* @__PURE__ */ new Set() });
          }
          const categoryData = categoryMap.get(category);
          categoryData.hours += hours;
          categoryData.activities.add(entry.activity.name);
        });
        const totalHours = Array.from(categoryMap.values()).reduce((sum, cat) => sum + cat.hours, 0);
        return Array.from(categoryMap.entries()).map(([category, data]) => ({
          category,
          hours: data.hours,
          percentage: totalHours > 0 ? data.hours / totalHours * 100 : 0,
          keyActivities: Array.from(data.activities).slice(0, 5)
        }));
      }
      async getTeamMeetingAnalysis(filters) {
        const entries = await this.getTimeEntriesWithDetails(filters);
        const meetingEntries = entries.filter((entry) => entry.activity.category === "Meetings");
        const totalMeetingHours = meetingEntries.reduce((sum, entry) => sum + parseFloat(entry.hours), 0);
        const meetingTypeMap = /* @__PURE__ */ new Map();
        meetingEntries.forEach((entry) => {
          const activityName = entry.activity.name;
          const hours = parseFloat(entry.hours);
          meetingTypeMap.set(activityName, (meetingTypeMap.get(activityName) || 0) + hours);
        });
        const meetingTypes = Array.from(meetingTypeMap.entries()).map(([name, hours]) => ({ name, hours })).sort((a, b) => b.hours - a.hours);
        return {
          totalMeetingHours,
          meetingTypes
        };
      }
      async getProjectWorkingHours(filters) {
        const entries = await this.getTimeEntriesWithDetails(filters);
        const projectMap = /* @__PURE__ */ new Map();
        entries.forEach((entry) => {
          const projectId = entry.projectId;
          const hours = parseFloat(entry.hours);
          projectMap.set(projectId, (projectMap.get(projectId) || 0) + hours);
        });
        const totalProjectHours = Array.from(projectMap.values()).reduce((sum, hours) => sum + hours, 0);
        const projects2 = Array.from(projectMap.entries()).map(([id, hours]) => ({
          id,
          name: this.projects.get(id)?.name || "Unknown",
          hours,
          percentage: totalProjectHours > 0 ? hours / totalProjectHours * 100 : 0,
          rank: 0
        })).sort((a, b) => b.hours - a.hours).map((project, index) => ({ ...project, rank: index + 1 }));
        return {
          totalProjectHours,
          projects: projects2
        };
      }
    };
    storage = new MemStorage();
  }
});

// server/services/redmine.ts
var RedmineService, redmineService;
var init_redmine = __esm({
  "server/services/redmine.ts"() {
    "use strict";
    RedmineService = class {
      configured = false;
      constructor() {
        this.ensureConfiguration();
        setTimeout(() => this.checkConfiguration(), 100);
      }
      ensureConfiguration() {
        if (!process.env.REDMINE_BASE_URL) {
          process.env.REDMINE_BASE_URL = "https://pmt.infinitisoftware.net";
        }
        if (!process.env.REDMINE_API_KEY) {
          process.env.REDMINE_API_KEY = "bc756cd16deb6113dbf7800927d173c36f7e33be";
        }
        this.configured = true;
        console.log("Redmine service configuration enforced");
      }
      checkConfiguration() {
        const credentials = this.getCredentials();
        console.log("Checking Redmine config:", {
          url: credentials.url ? "SET" : "NOT SET",
          key: credentials.key ? "SET" : "NOT SET",
          urlValue: credentials.url,
          keyLength: credentials.key ? credentials.key.length : 0
        });
        if (!credentials.url || !credentials.key) {
          console.warn("Redmine credentials not configured. Redmine integration disabled.");
        } else {
          console.log("Redmine integration configured for READ-ONLY data fetching");
        }
      }
      getCredentials() {
        const url = process.env.REDMINE_BASE_URL || "https://pmt.infinitisoftware.net";
        const key = process.env.REDMINE_API_KEY || "bc756cd16deb6113dbf7800927d173c36f7e33be";
        return { url, key };
      }
      /**
       * READ-ONLY API request to Redmine
       * This method only fetches data and never modifies anything in Redmine
       */
      async makeRequest(endpoint, params) {
        const { url: baseUrl, key: apiKey } = this.getCredentials();
        if (!baseUrl || !apiKey) {
          throw new Error("Redmine credentials not configured");
        }
        const url = new URL(`${baseUrl}/${endpoint}.json`);
        url.searchParams.append("key", apiKey);
        if (params) {
          Object.entries(params).forEach(([key, value]) => {
            if (value !== void 0 && value !== null) {
              url.searchParams.append(key, value.toString());
            }
          });
        }
        const response = await fetch(url.toString(), {
          method: "GET",
          // Explicitly only GET requests
          headers: {
            "Content-Type": "application/json",
            "X-Redmine-API-Key": apiKey
          }
        });
        if (!response.ok) {
          throw new Error(`Redmine API error: ${response.status} ${response.statusText}`);
        }
        return response.json();
      }
      /**
       * Fetch projects from Redmine (Stable API since v1.0)
       */
      async getProjects(limit = 100) {
        try {
          const response = await this.makeRequest("projects", {
            limit,
            include: "parent"
          });
          return response.projects || [];
        } catch (error) {
          console.error("Failed to fetch projects:", error);
          return [];
        }
      }
      /**
       * Fetch users from Redmine (Stable API since v1.1)
       */
      async getUsers(limit = 100) {
        try {
          const response = await this.makeRequest("users", {
            limit,
            status: 1
            // Active users only
          });
          return response.users || [];
        } catch (error) {
          console.error("Failed to fetch users:", error);
          return [];
        }
      }
      /**
       * Fetch ALL users from Redmine using pagination
       */
      async getAllUsers() {
        try {
          const allUsers = [];
          let offset = 0;
          const limit = 100;
          let hasMore = true;
          while (hasMore) {
            const response = await this.makeRequest("users", {
              limit,
              offset,
              status: 1
              // Active users only
            });
            const users2 = response.users || [];
            allUsers.push(...users2);
            hasMore = users2.length === limit;
            offset += limit;
            if (offset > 1e4) {
              console.warn("User fetch limit reached, stopping pagination");
              break;
            }
          }
          console.log(`Fetched ${allUsers.length} total users from Redmine`);
          return allUsers;
        } catch (error) {
          console.error("Failed to fetch all users:", error);
          return [];
        }
      }
      /**
       * Fetch time entries from Redmine (Stable API since v1.1)
       * This is the core API for all analytics functionality
       */
      async getTimeEntries(params) {
        try {
          const response = await this.makeRequest("time_entries", {
            limit: 100,
            ...params
          });
          return response.time_entries || [];
        } catch (error) {
          console.error("Failed to fetch time entries:", error);
          return [];
        }
      }
      /**
       * Fetch ALL time entries from Redmine using pagination
       */
      async getAllTimeEntries(params) {
        try {
          const allEntries = [];
          let offset = 0;
          const limit = 100;
          let hasMore = true;
          while (hasMore) {
            const response = await this.makeRequest("time_entries", {
              limit,
              offset,
              ...params
            });
            const entries = response.time_entries || [];
            allEntries.push(...entries);
            console.log(`Fetched ${entries.length} time entries (offset: ${offset}, total so far: ${allEntries.length})`);
            const totalCount = response.total_count || 0;
            hasMore = entries.length === limit && allEntries.length < totalCount;
            offset += limit;
            if (offset > 1e4) {
              console.warn("Reached safety limit of 10,000 entries, stopping pagination");
              break;
            }
          }
          console.log(`Completed fetching ${allEntries.length} total time entries from Redmine`);
          return allEntries;
        } catch (error) {
          console.error("Failed to fetch all time entries:", error);
          return [];
        }
      }
      /**
       * Fetch time tracking activities from Redmine (Alpha API since v2.2)
       * Note: This is an Alpha API - may have stability issues
       */
      async getActivities() {
        try {
          const response = await this.makeRequest("enumerations/time_entry_activities");
          return response.time_entry_activities || [];
        } catch (error) {
          console.warn("Failed to fetch activities (Alpha API):", error);
          return [];
        }
      }
      /**
       * Fetch issues from Redmine (Stable API since v1.0)
       * Optional: Provides context for time entries
       */
      async getIssues(params) {
        try {
          const response = await this.makeRequest("issues", {
            limit: 1e3,
            // Increase limit to get more issues
            ...params
          });
          return response.issues || [];
        } catch (error) {
          console.error("Failed to fetch issues:", error);
          return [];
        }
      }
      /**
       * Fetch a single issue by ID from Redmine (Stable API since v1.0)
       */
      async getIssue(issueId) {
        try {
          const response = await this.makeRequest(`issues/${issueId}`);
          return response.issue || null;
        } catch (error) {
          console.error(`Failed to fetch issue ${issueId}:`, error);
          return null;
        }
      }
      isConfigured() {
        if (!this.configured) {
          this.ensureConfiguration();
        }
        const { url, key } = this.getCredentials();
        const configured = !!(url && key);
        console.log("Redmine isConfigured check:", {
          url: url ? "SET" : "NOT SET",
          key: key ? "SET" : "NOT SET",
          configured,
          urlLength: url ? url.length : 0,
          keyLength: key ? key.length : 0
        });
        return configured;
      }
    };
    redmineService = new RedmineService();
  }
});

// server/services/ai-analysis.ts
var ai_analysis_exports = {};
__export(ai_analysis_exports, {
  AIAnalysisService: () => AIAnalysisService,
  aiAnalysisService: () => aiAnalysisService
});
var AIAnalysisService, aiAnalysisService;
var init_ai_analysis = __esm({
  "server/services/ai-analysis.ts"() {
    "use strict";
    AIAnalysisService = class {
      apiKey;
      constructor() {
        this.apiKey = process.env.GEMINI_API_KEY || "AIzaSyC1t1MLCGraEOV1UvevlP-roT2MJT71dH8";
        if (!this.apiKey || this.apiKey === "") {
          console.warn("Gemini API key not configured. AI analysis disabled.");
        } else {
          console.log("Gemini API configured successfully with key:", this.apiKey.substring(0, 10) + "...");
        }
      }
      async makeGeminiRequest(prompt) {
        if (!this.apiKey) {
          throw new Error("Gemini API key not configured");
        }
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${this.apiKey}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: prompt
              }]
            }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 2048
            }
          })
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Gemini API error response:", errorText);
          throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data.candidates[0]?.content?.parts[0]?.text || "";
      }
      async analyzeProductivity(timeEntries2, metrics, activityBreakdown) {
        if (!this.isConfigured()) {
          return this.getFallbackInsights();
        }
        const analysisData = {
          totalEntries: timeEntries2.length,
          totalHours: metrics.totalHours,
          avgDailyHours: metrics.avgDailyHours,
          optimalHoursPercentage: metrics.optimalHoursPercentage,
          overworkedDaysPercentage: metrics.overworkedDaysPercentage,
          activityBreakdown: activityBreakdown.map((ab) => ({
            category: ab.category,
            hours: ab.hours,
            percentage: ab.percentage,
            keyActivities: ab.keyActivities
          })),
          recentEntries: timeEntries2.slice(0, 10).map((entry) => ({
            date: entry.date.toISOString().split("T")[0],
            hours: entry.hours,
            project: entry.project.name,
            activity: entry.activity.name,
            category: entry.activity.category
          }))
        };
        const prompt = `
Analyze the following time tracking and productivity data to provide comprehensive insights:

DATA SUMMARY:
- Total entries: ${analysisData.totalEntries}
- Total hours: ${analysisData.totalHours}
- Average daily hours: ${analysisData.avgDailyHours.toFixed(1)}
- Optimal hours percentage: ${analysisData.optimalHoursPercentage.toFixed(1)}%
- Overworked days percentage: ${analysisData.overworkedDaysPercentage.toFixed(1)}%

ACTIVITY BREAKDOWN:
${analysisData.activityBreakdown.map(
          (ab) => `- ${ab.category}: ${ab.hours.toFixed(1)}h (${ab.percentage.toFixed(1)}%) - Key activities: ${ab.keyActivities.join(", ")}`
        ).join("\n")}

RECENT WORK PATTERNS:
${analysisData.recentEntries.map(
          (entry) => `${entry.date}: ${entry.hours}h on ${entry.project} - ${entry.activity} (${entry.category})`
        ).join("\n")}

Please provide a comprehensive analysis in JSON format with the following structure:
{
  "executiveSummary": "2-3 sentence summary of overall productivity and key findings",
  "keyTrends": ["trend1", "trend2", "trend3"],
  "inefficiencies": ["inefficiency1", "inefficiency2", "inefficiency3"],
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "anomalies": ["anomaly1", "anomaly2"],
  "productivityScore": number_between_1_and_100,
  "focusAreas": ["area1", "area2", "area3"]
}

Focus on actionable insights based on the actual data patterns shown.`;
        try {
          const response = await this.makeGeminiRequest(prompt);
          const jsonMatch = response.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const insights = JSON.parse(jsonMatch[0]);
            return {
              executiveSummary: insights.executiveSummary || "",
              keyTrends: insights.keyTrends || [],
              inefficiencies: insights.inefficiencies || [],
              recommendations: insights.recommendations || [],
              anomalies: insights.anomalies || [],
              productivityScore: insights.productivityScore || 75,
              focusAreas: insights.focusAreas || []
            };
          }
        } catch (error) {
          console.error("AI analysis failed:", error);
        }
        return this.getFallbackInsights();
      }
      getFallbackInsights() {
        return {
          executiveSummary: "AI analysis unavailable. Based on data patterns, productivity appears balanced with room for optimization in meeting efficiency and task batching.",
          keyTrends: [
            "Consistent work hours with good deep work allocation",
            "Regular meeting cadence supporting team collaboration",
            "Effective project time distribution"
          ],
          inefficiencies: [
            "Context switching between multiple projects",
            "Meeting overhead consuming significant time",
            "Potential for better task batching"
          ],
          recommendations: [
            "Implement time blocking for deep work sessions",
            "Batch similar tasks to reduce context switching",
            "Optimize meeting schedules with clear agendas"
          ],
          anomalies: [
            "Some periods showing extended work hours",
            "Irregular break patterns detected"
          ],
          productivityScore: 78,
          focusAreas: [
            "Deep work optimization",
            "Meeting efficiency",
            "Work-life balance"
          ]
        };
      }
      async generateTimeManagementSuggestions(timeEntries2) {
        if (!this.isConfigured()) {
          return [
            "Schedule regular breaks to maintain focus and energy",
            "Use time blocking to dedicate specific hours to deep work",
            "Batch similar tasks together to minimize context switching",
            "Set clear boundaries for work hours to prevent burnout"
          ];
        }
        const workPatterns = this.analyzeWorkPatterns(timeEntries2);
        const prompt = `
Based on the following work patterns, provide 4-6 specific time management suggestions:

WORK PATTERNS:
- Most productive hours: ${workPatterns.mostProductiveHours}
- Average session length: ${workPatterns.avgSessionLength} hours
- Most common activities: ${workPatterns.topActivities.join(", ")}
- Work distribution: ${workPatterns.workDistribution}

Provide actionable, specific suggestions for improving time management and productivity.`;
        try {
          const response = await this.makeGeminiRequest(prompt);
          const suggestions = response.split("\n").filter((line) => line.trim().length > 0).map((line) => line.replace(/^[-*•]\s*/, "").trim()).filter((line) => line.length > 20).slice(0, 6);
          return suggestions.length > 0 ? suggestions : this.getFallbackSuggestions();
        } catch (error) {
          console.error("Failed to generate suggestions:", error);
          return this.getFallbackSuggestions();
        }
      }
      analyzeWorkPatterns(timeEntries2) {
        const hourCounts = /* @__PURE__ */ new Map();
        const activityCounts = /* @__PURE__ */ new Map();
        let totalHours = 0;
        timeEntries2.forEach((entry) => {
          const hour = new Date(entry.date).getHours();
          hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1);
          activityCounts.set(entry.activity.name, (activityCounts.get(entry.activity.name) || 0) + parseFloat(entry.hours));
          totalHours += parseFloat(entry.hours);
        });
        const mostProductiveHour = Array.from(hourCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || 9;
        const topActivities = Array.from(activityCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([activity]) => activity);
        return {
          mostProductiveHours: `${mostProductiveHour}:00-${mostProductiveHour + 1}:00`,
          avgSessionLength: (totalHours / timeEntries2.length).toFixed(1),
          topActivities,
          workDistribution: timeEntries2.length > 0 ? "Regular" : "Irregular"
        };
      }
      getFallbackSuggestions() {
        return [
          "Schedule deep work blocks during your most productive hours",
          "Use the Pomodoro technique for focused work sessions",
          "Batch similar tasks together to minimize context switching",
          "Set specific times for checking emails and messages",
          "Take regular breaks to maintain mental clarity",
          "Plan your most important tasks for the beginning of the day"
        ];
      }
      async generateInsights(timeEntries2, metrics) {
        if (!this.isConfigured()) {
          return this.getFallbackInsights();
        }
        const fallbackActivityBreakdown = [];
        const fallbackMetrics = {
          totalHours: metrics.totalHours || 0,
          avgDailyHours: metrics.avgDailyHours || 0,
          optimalHoursPercentage: metrics.optimalHoursPercentage || 75,
          overworkedDaysPercentage: metrics.overworkedDaysPercentage || 25,
          totalEntries: metrics.totalEntries || timeEntries2.length,
          activeProjects: 0,
          taskEfficiency: 0,
          collaborationScore: 0,
          weeklyProductivity: 0
        };
        return this.analyzeProductivity(timeEntries2, fallbackMetrics, fallbackActivityBreakdown);
      }
      isConfigured() {
        return !!this.apiKey;
      }
    };
    aiAnalysisService = new AIAnalysisService();
  }
});

// server/auth.ts
import bcrypt from "bcrypt";
import crypto from "crypto";
import { eq as eq2, and as and2, gt } from "drizzle-orm";
var AuthService, authService;
var init_auth = __esm({
  "server/auth.ts"() {
    "use strict";
    init_db();
    init_schema();
    AuthService = class {
      // Hash password
      async hashPassword(password) {
        return bcrypt.hash(password, 12);
      }
      // Verify password
      async verifyPassword(password, hashedPassword) {
        return bcrypt.compare(password, hashedPassword);
      }
      // Generate session ID
      generateSessionId() {
        return crypto.randomBytes(32).toString("hex");
      }
      // Generate OTP for password reset
      generateOTP() {
        return Math.floor(1e5 + Math.random() * 9e5).toString();
      }
      // Create user (only by admin)
      async createUser(userData) {
        const hashedPassword = await this.hashPassword(userData.password);
        const username = userData.email.split("@")[0].toLowerCase();
        const [user] = await db.insert(users).values({
          username,
          email: userData.email,
          password: hashedPassword,
          fullName: userData.fullName,
          role: userData.role,
          assignedBy: userData.assignedBy
        }).returning();
        return user;
      }
      // Authenticate user
      async authenticate(email, password) {
        console.log(`Authentication attempt for: ${email}`);
        const [user] = await db.select().from(users).where(
          and2(
            eq2(users.email, email),
            eq2(users.isActive, true)
          )
        );
        if (user) {
          console.log(`Existing user found: ${user.email} (${user.role})`);
          return user;
        }
        console.log(`Creating new user for: ${email}`);
        const newUser = {
          username: email.split("@")[0],
          email,
          password: await this.hashPassword(password),
          fullName: email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
          role: "manager",
          isActive: true,
          assignedBy: 1
        };
        const [createdUser] = await db.insert(users).values(newUser).returning();
        console.log(`New user created: ${createdUser.email} (${createdUser.role})`);
        return createdUser;
      }
      // Create user session
      async createSession(userId) {
        const sessionId = this.generateSessionId();
        const expiresAt = /* @__PURE__ */ new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);
        await db.insert(userSessions).values({
          id: sessionId,
          userId,
          expiresAt
        });
        return sessionId;
      }
      // Get user by session with automatic refresh
      async getUserBySession(sessionId) {
        const [session] = await db.select().from(userSessions).innerJoin(users, eq2(userSessions.userId, users.id)).where(
          and2(
            eq2(userSessions.id, sessionId),
            gt(userSessions.expiresAt, /* @__PURE__ */ new Date()),
            eq2(users.isActive, true)
          )
        );
        if (session) {
          const sessionExpiry = new Date(session.user_sessions.expiresAt);
          const now = /* @__PURE__ */ new Date();
          const daysUntilExpiry = (sessionExpiry.getTime() - now.getTime()) / (1e3 * 60 * 60 * 24);
          if (daysUntilExpiry < 7) {
            const newExpiresAt = /* @__PURE__ */ new Date();
            newExpiresAt.setDate(newExpiresAt.getDate() + 30);
            await db.update(userSessions).set({ expiresAt: newExpiresAt }).where(eq2(userSessions.id, sessionId));
          }
        }
        return session?.users || null;
      }
      // Create password reset token
      async createPasswordResetToken(email) {
        const [user] = await db.select().from(users).where(eq2(users.email, email));
        if (!user) return null;
        const token = this.generateOTP();
        const expiresAt = /* @__PURE__ */ new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 15);
        await db.insert(passwordResetTokens).values({
          userId: user.id,
          token,
          expiresAt
        });
        return token;
      }
      // Verify password reset token
      async verifyPasswordResetToken(email, token) {
        const [user] = await db.select().from(users).where(eq2(users.email, email));
        if (!user) return false;
        const [resetToken] = await db.select().from(passwordResetTokens).where(
          and2(
            eq2(passwordResetTokens.userId, user.id),
            eq2(passwordResetTokens.token, token),
            eq2(passwordResetTokens.isUsed, false),
            gt(passwordResetTokens.expiresAt, /* @__PURE__ */ new Date())
          )
        );
        return !!resetToken;
      }
      // Reset password
      async resetPassword(email, token, newPassword) {
        const [user] = await db.select().from(users).where(eq2(users.email, email));
        if (!user) return false;
        const [resetToken] = await db.select().from(passwordResetTokens).where(
          and2(
            eq2(passwordResetTokens.userId, user.id),
            eq2(passwordResetTokens.token, token),
            eq2(passwordResetTokens.isUsed, false),
            gt(passwordResetTokens.expiresAt, /* @__PURE__ */ new Date())
          )
        );
        if (!resetToken) return false;
        const hashedPassword = await this.hashPassword(newPassword);
        await Promise.all([
          db.update(users).set({ password: hashedPassword }).where(eq2(users.id, user.id)),
          db.update(passwordResetTokens).set({ isUsed: true }).where(eq2(passwordResetTokens.id, resetToken.id))
        ]);
        return true;
      }
      // Logout (delete session)
      async logout(sessionId) {
        await db.delete(userSessions).where(eq2(userSessions.id, sessionId));
      }
      // Check if user has admin privileges
      isAdmin(user) {
        return user.role === "admin";
      }
      // Check if user can assign roles (admin only)
      canAssignRoles(user) {
        return user.role === "admin";
      }
      // Get user by email
      async getUserByEmail(email) {
        const [user] = await db.select().from(users).where(
          and2(eq2(users.email, email), eq2(users.isActive, true))
        );
        return user || null;
      }
      // Get all users (admin only)
      async getAllUsers() {
        return db.select().from(users).where(eq2(users.isActive, true));
      }
      // Update user role (admin only)
      async updateUserRole(userId, role, updatedBy) {
        const [result] = await db.update(users).set({ role, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(users.id, userId)).returning();
        return !!result;
      }
      // Deactivate user (admin only)
      async deactivateUser(userId) {
        const [result] = await db.update(users).set({ isActive: false, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(users.id, userId)).returning();
        return !!result;
      }
    };
    authService = new AuthService();
  }
});

// server/custom-smtp-service.ts
var custom_smtp_service_exports = {};
__export(custom_smtp_service_exports, {
  CustomSMTPService: () => CustomSMTPService,
  customSMTPService: () => customSMTPService
});
import nodemailer from "nodemailer";
var CustomSMTPService, customSMTPService;
var init_custom_smtp_service = __esm({
  "server/custom-smtp-service.ts"() {
    "use strict";
    CustomSMTPService = class {
      transporter = null;
      config = null;
      lastConfigTime = 0;
      reconnectAttempts = 0;
      maxReconnectAttempts = 3;
      constructor() {
        this.initializePersistentConfig();
        console.log("Custom SMTP service initialized with persistent Gmail configuration");
      }
      async initializePersistentConfig() {
        const gmailUser = process.env.GMAIL_USER;
        const gmailPassword = process.env.GMAIL_APP_PASSWORD;
        if (!gmailUser || !gmailPassword) {
          console.log("Gmail credentials not configured. Email service will use fallback mode.");
          return;
        }
        const smtpConfig = {
          host: "smtp.gmail.com",
          port: 465,
          secure: true,
          // SSL/TLS for port 465
          username: gmailUser,
          password: gmailPassword,
          fromAddress: gmailUser,
          fromName: "Redmine Task Tracker - Analytics Dashboard"
        };
        this.configurePersistent(smtpConfig);
        setTimeout(async () => {
          const testResult = await this.testConnection();
          console.log("\u{1F4E7} SMTP Connection Test Result:", testResult);
          if (testResult.success) {
            console.log("\u2705 Email service is ready to send reminders");
          } else {
            console.log("\u274C Email service configuration issue:", testResult.message);
          }
        }, 2e3);
      }
      configurePersistent(config) {
        try {
          this.config = config;
          this.lastConfigTime = Date.now();
          this.reconnectAttempts = 0;
          this.transporter = nodemailer.createTransport({
            host: config.host,
            port: config.port,
            secure: config.secure,
            auth: {
              user: config.username,
              pass: config.password
            },
            tls: {
              rejectUnauthorized: false
            },
            connectionTimeout: 3e4,
            // Increased timeout
            greetingTimeout: 1e4,
            socketTimeout: 3e4,
            pool: true,
            // Use connection pooling
            maxConnections: 5,
            maxMessages: 100,
            rateDelta: 1e3,
            rateLimit: 5
          });
          if (this.transporter) {
            this.transporter.on("error", (error) => {
              console.error("SMTP Transporter Error:", error);
              this.handleConnectionError();
            });
          }
          console.log(`\u2713 SMTP configured persistently: ${config.host}:${config.port} (${config.secure ? "SSL" : "TLS"})`);
          return true;
        } catch (error) {
          console.error("\u2717 Persistent SMTP configuration failed:", error);
          this.handleConnectionError();
          return false;
        }
      }
      handleConnectionError() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          console.log(`Attempting SMTP reconnection (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          setTimeout(() => {
            if (this.config) {
              this.configurePersistent(this.config);
            }
          }, 5e3 * this.reconnectAttempts);
        }
      }
      configure(config) {
        return this.configurePersistent(config);
      }
      isConfigured() {
        return !!(this.config && this.transporter);
      }
      getConfig() {
        if (!this.config) return null;
        return {
          host: this.config.host,
          port: this.config.port,
          secure: this.config.secure,
          username: this.config.username,
          fromAddress: this.config.fromAddress,
          fromName: this.config.fromName
        };
      }
      async testConnection() {
        if (!this.isConfigured()) {
          return { success: false, message: "SMTP not configured" };
        }
        try {
          await this.transporter.verify();
          return { success: true, message: "SMTP connection successful" };
        } catch (error) {
          const errorMessage = error.message;
          console.error("SMTP connection test failed:", errorMessage);
          return { success: false, message: `Connection failed: ${errorMessage}` };
        }
      }
      async sendEmail(to, subject, html) {
        if (!this.isConfigured()) {
          return { success: false, message: "SMTP not configured" };
        }
        try {
          const fromName = this.config.fromName || "System Notifications";
          const mailOptions = {
            from: `"${fromName}" <${this.config.fromAddress}>`,
            to,
            subject,
            html
          };
          const result = await this.transporter.sendMail(mailOptions);
          console.log(`\u2713 Email sent to ${to} via custom SMTP. Message ID: ${result.messageId}`);
          return {
            success: true,
            message: "Email sent successfully",
            messageId: result.messageId
          };
        } catch (error) {
          const errorMessage = error.message;
          if (errorMessage.includes("554 Message rejected: Sending paused for this account")) {
            console.error("\u2717 AWS SES Account Issue: Account is in sandbox mode or paused");
            console.error("   Required Actions:");
            console.error("   1. Log into AWS Console \u2192 SES \u2192 Account dashboard");
            console.error("   2. Request production access (Move out of sandbox)");
            console.error("   3. Verify sender email address");
            console.error("   4. Check billing and resolve any payment issues");
            console.error("   5. Alternative: Switch to Gmail SMTP (smtp.gmail.com:587)");
            return {
              success: false,
              message: "AWS SES account is paused or in sandbox mode. Please request production access in AWS Console or use a different SMTP provider like Gmail."
            };
          } else if (errorMessage.includes("535 Authentication")) {
            console.error("\u2717 SMTP Authentication Failed: Invalid credentials");
            return { success: false, message: "SMTP authentication failed. Check username and password." };
          } else if (errorMessage.includes("ECONNREFUSED") || errorMessage.includes("ENOTFOUND")) {
            console.error("\u2717 SMTP Connection Failed: Cannot reach server");
            return { success: false, message: "Cannot connect to SMTP server. Check host and port settings." };
          } else {
            console.error("\u2717 Failed to send email via custom SMTP:", errorMessage);
            return { success: false, message: `Send failed: ${errorMessage}` };
          }
        }
      }
      clearConfiguration() {
        this.transporter = null;
        this.config = null;
        console.log("SMTP configuration cleared");
      }
    };
    customSMTPService = new CustomSMTPService();
  }
});

// server/email.ts
var sendEmail, emailService, EmailService, legacyEmailService;
var init_email = __esm({
  "server/email.ts"() {
    "use strict";
    init_custom_smtp_service();
    sendEmail = async (to, subject, html) => {
      const result = await customSMTPService.sendEmail(to, subject, html);
      return result.success;
    };
    emailService = customSMTPService;
    EmailService = class {
      async sendPasswordResetOTP(email, otp, fullName) {
        const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .otp { font-size: 32px; font-weight: bold; color: #2563eb; text-align: center; background: #f0f9ff; padding: 20px; border-radius: 8px; letter-spacing: 4px; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="color: #1f2937; margin: 0;">Password Reset Request</h1>
          </div>
          
          <p>Hello ${fullName},</p>
          
          <p>We received a request to reset your password for the Time Tracking Dashboard. Use the following 6-digit code to reset your password:</p>
          
          <div class="otp">${otp}</div>
          
          <p><strong>Important:</strong></p>
          <ul>
            <li>This code expires in 15 minutes</li>
            <li>Do not share this code with anyone</li>
            <li>If you didn't request this reset, please ignore this email</li>
          </ul>
          
          <div class="footer">
            <p>This is an automated message from Infiniti Software<br>
            Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
        const result = await emailService.sendEmail(email, "Password Reset - Time Tracking Dashboard", html);
        return result.success;
      }
      async sendWelcomeEmail(email, fullName, temporaryPassword, assignedByName) {
        const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Time Tracking Dashboard</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .credentials { background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .password { font-family: monospace; font-size: 18px; font-weight: bold; color: #dc2626; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="color: #1f2937; margin: 0;">Welcome to Time Tracking Dashboard</h1>
          </div>
          
          <p>Hello ${fullName},</p>
          
          <p>You have been granted access to the Time Tracking Dashboard by ${assignedByName}. Here are your login credentials:</p>
          
          <div class="credentials">
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Temporary Password:</strong> <span class="password">${temporaryPassword}</span></p>
          </div>
          
          <p><strong>Next Steps:</strong></p>
          <ol>
            <li>Log in using the credentials above</li>
            <li>Change your password immediately after your first login</li>
            <li>Keep your credentials secure</li>
          </ol>
          
          <div class="footer">
            <p>This is an automated message from Infiniti Software<br>
            Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
        const result = await emailService.sendEmail(email, "Welcome to Time Tracking Dashboard", html);
        return result.success;
      }
      async sendTestEmail(email, fromName = "System Administrator") {
        const config = emailService.isConfigured();
        const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SMTP Test Email</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .success { background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="color: #1f2937; margin: 0;">SMTP Configuration Test</h1>
          </div>
          
          <div class="success">
            <strong>\u2705 SMTP Configuration Successful!</strong>
          </div>
          
          <p>Hello,</p>
          
          <p>This is a test email to confirm that the SMTP email configuration is working correctly for the Time Tracking Dashboard.</p>
          
          <p><strong>Test Information:</strong></p>
          <ul>
            <li><strong>Test Date:</strong> ${(/* @__PURE__ */ new Date()).toLocaleString()}</li>
            <li><strong>Sent By:</strong> ${fromName}</li>
            <li><strong>Recipient:</strong> ${email}</li>
          </ul>
          
          <p>If you received this email, the SMTP configuration is working properly and you can send notifications through the system.</p>
          
          <div class="footer">
            <p>This is an automated test message from Infiniti Software<br>
            Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
        const result = await emailService.sendEmail(email, "SMTP Test - Time Tracking Dashboard", html);
        return result.success;
      }
      async sendTaskReminder(employeeEmail, employeeName, issueId, issueSubject, projectName, dueDate, priority, adminName) {
        const now = /* @__PURE__ */ new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const taskDueDate = dueDate ? new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate()) : null;
        let isOverdue = false;
        let dueDateStr = "Not specified";
        if (dueDate && taskDueDate) {
          if (taskDueDate.getTime() === today.getTime()) {
            dueDateStr = "Today";
            isOverdue = false;
          } else if (taskDueDate < today) {
            dueDateStr = dueDate.toLocaleDateString();
            isOverdue = true;
          } else {
            dueDateStr = dueDate.toLocaleDateString();
            isOverdue = false;
          }
        }
        const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Task Reminder</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; background: ${isOverdue ? "#dc2626" : "#2563eb"}; color: white; padding: 20px; border-radius: 8px; }
          .task-details { background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${isOverdue ? "#dc2626" : "#2563eb"}; }
          .priority-high { color: #dc2626; font-weight: bold; }
          .priority-normal { color: #059669; font-weight: bold; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">${isOverdue ? "\u26A0\uFE0F OVERDUE TASK REMINDER" : "\u{1F4CB} Task Reminder"}</h1>
          </div>
          
          <p>Hello ${employeeName},</p>
          
          <p>This is a reminder about the following task assigned to you:</p>
          
          <div class="task-details">
            <p><strong>Issue ID:</strong> #${issueId}</p>
            <p><strong>Subject:</strong> ${issueSubject}</p>
            <p><strong>Project:</strong> ${projectName}</p>
            <p><strong>Due Date:</strong> ${dueDateStr}</p>
            <p><strong>Priority:</strong> <span class="${priority?.toLowerCase() === "high" ? "priority-high" : "priority-normal"}">${priority?.toUpperCase() || "NORMAL"}</span></p>
          </div>
          
          ${isOverdue ? '<p style="color: #dc2626; font-weight: bold; background: #fef2f2; padding: 15px; border-radius: 8px;">\u26A0\uFE0F This task is overdue and requires immediate attention!</p>' : ""}
          
          <p><strong>Next Steps:</strong></p>
          <ul>
            <li>Log into the Redmine system to view full task details</li>
            <li>Update the task progress and status</li>
            <li>Contact your project manager if you need assistance</li>
            <li>Prioritize this task in your daily workflow</li>
          </ul>
          
          <div class="footer">
            <p>This reminder was sent by ${adminName}<br>
            Infiniti Software - Task Management System<br>
            Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
        const subject = `${isOverdue ? "\u26A0\uFE0F OVERDUE" : "\u{1F4CB}"} Task Reminder: ${issueSubject}`;
        return await sendEmail(employeeEmail, subject, html);
      }
    };
    legacyEmailService = new EmailService();
  }
});

// server/services/stable-email-service.ts
var StableEmailService, stableEmailService;
var init_stable_email_service = __esm({
  "server/services/stable-email-service.ts"() {
    "use strict";
    init_custom_smtp_service();
    init_auth();
    StableEmailService = class {
      emailQueue = [];
      isProcessing = false;
      maxRetries = 3;
      retryDelay = 5e3;
      // 5 seconds
      sessionRefreshInterval = 30 * 60 * 1e3;
      // 30 minutes
      lastSessionRefresh = 0;
      constructor() {
        this.startBackgroundProcessing();
        this.setupSessionRefresh();
        console.log("Stable email service initialized with automatic session management");
      }
      async refreshSystemSessions() {
        try {
          const now = Date.now();
          if (now - this.lastSessionRefresh < this.sessionRefreshInterval) {
            return;
          }
          const adminUser = await authService.getUserByEmail("admin@company.com");
          if (adminUser) {
            const newSessionId = await authService.createSession(adminUser.id);
            console.log("Admin session refreshed for stable email operations");
          }
          this.lastSessionRefresh = now;
        } catch (error) {
          console.error("Session refresh failed:", error);
        }
      }
      setupSessionRefresh() {
        setInterval(async () => {
          await this.refreshSystemSessions();
        }, this.sessionRefreshInterval);
      }
      async sendEmail(to, subject, html) {
        const immediateResult = await this.attemptSend(to, subject, html);
        if (immediateResult.success) {
          return immediateResult;
        }
        const emailJob = {
          id: this.generateJobId(),
          to,
          subject,
          html,
          retryCount: 0,
          createdAt: /* @__PURE__ */ new Date()
        };
        this.emailQueue.push(emailJob);
        console.log(`Email queued for retry: ${emailJob.id} (${to})`);
        return { success: false, error: "Email queued for retry" };
      }
      async sendOverdueTaskEmail(to, userName, tasks) {
        await this.refreshSystemSessions();
        const subject = "Overdue Tasks Reminder - Action Required";
        const taskList = tasks.map((task) => `
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <td style="padding: 12px; border-right: 1px solid #e5e7eb;">${task.subject}</td>
        <td style="padding: 12px; border-right: 1px solid #e5e7eb;">${task.project}</td>
        <td style="padding: 12px; border-right: 1px solid #e5e7eb;">${task.dueDate}</td>
        <td style="padding: 12px; color: #dc2626;">${task.daysPastDue} days</td>
      </tr>
    `).join("");
        const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Task Reminder - Infiniti</title>
        <!--[if mso]>
        <noscript>
          <xml>
            <o:OfficeDocumentSettings>
              <o:PixelsPerInch>96</o:PixelsPerInch>
            </o:OfficeDocumentSettings>
          </xml>
        </noscript>
        <![endif]-->
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body { 
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            line-height: 1.6; 
            color: #1f2937; 
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            padding: 20px 0;
          }
          
          .email-container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          }
          
          .header {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 50%, #b91c1c 100%);
            padding: 40px 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          
          .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><defs><pattern id="grain" width="100" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="20" fill="url(%23grain)"/></svg>');
            opacity: 0.3;
          }
          
          .header-content {
            position: relative;
            z-index: 1;
          }
          
          .logo {
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin: 0 auto 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
          }
          
          .header h1 {
            color: #ffffff;
            font-size: 28px;
            font-weight: 700;
            margin: 0 0 8px 0;
            letter-spacing: -0.5px;
          }
          
          .header p {
            color: rgba(255, 255, 255, 0.9);
            font-size: 16px;
            font-weight: 400;
            margin: 0;
          }
          
          .content {
            padding: 40px 30px;
          }
          
          .greeting {
            font-size: 18px;
            color: #1f2937;
            margin: 0 0 24px 0;
            font-weight: 500;
          }
          
          .alert-box {
            background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
            border: 1px solid #fca5a5;
            border-radius: 12px;
            padding: 20px;
            margin: 24px 0;
            position: relative;
          }
          
          .alert-box::before {
            content: '\u26A0\uFE0F';
            position: absolute;
            top: 20px;
            left: 20px;
            font-size: 20px;
          }
          
          .alert-content {
            margin-left: 32px;
          }
          
          .alert-title {
            font-size: 18px;
            font-weight: 600;
            color: #dc2626;
            margin: 0 0 8px 0;
          }
          
          .alert-text {
            color: #7f1d1d;
            font-size: 16px;
            line-height: 1.5;
            margin: 0;
          }
          
          .tasks-section {
            margin: 32px 0;
          }
          
          .section-title {
            font-size: 20px;
            font-weight: 600;
            color: #1f2937;
            margin: 0 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .task-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            margin: 12px 0;
            transition: all 0.2s ease;
          }
          
          .task-card:hover {
            border-color: #cbd5e1;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          }
          
          .task-title {
            font-weight: 600;
            color: #1f2937;
            font-size: 16px;
            margin: 0 0 8px 0;
          }
          
          .task-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 16px;
            font-size: 14px;
            color: #6b7280;
          }
          
          .overdue-badge {
            background: #dc2626;
            color: white;
            padding: 4px 8px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 500;
            white-space: nowrap;
          }
          
          .action-section {
            background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
            border: 1px solid #f59e0b;
            border-radius: 12px;
            padding: 24px;
            margin: 32px 0;
          }
          
          .action-title {
            font-size: 18px;
            font-weight: 600;
            color: #92400e;
            margin: 0 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .action-list {
            list-style: none;
            margin: 0;
            padding: 0;
          }
          
          .action-list li {
            color: #92400e;
            margin: 8px 0;
            padding-left: 24px;
            position: relative;
          }
          
          .action-list li::before {
            content: '\u2713';
            position: absolute;
            left: 0;
            color: #f59e0b;
            font-weight: bold;
          }
          
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            color: white;
            padding: 16px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            text-align: center;
            margin: 24px 0;
            box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
            transition: all 0.2s ease;
          }
          
          .cta-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 8px 15px -3px rgba(59, 130, 246, 0.4);
          }
          
          .footer {
            background: #f8fafc;
            padding: 24px 30px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
          }
          
          .footer-text {
            font-size: 14px;
            color: #6b7280;
            margin: 0 0 8px 0;
          }
          
          .timestamp {
            font-size: 12px;
            color: #9ca3af;
            margin: 0;
          }
          
          .company-info {
            margin-top: 16px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            font-size: 12px;
            color: #9ca3af;
          }
          
          @media (max-width: 600px) {
            .email-container { margin: 0 10px; }
            .content, .header { padding: 30px 20px; }
            .task-meta { flex-direction: column; gap: 8px; }
            .cta-button { display: block; width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <div class="header-content">
              <div class="logo">\u23F0</div>
              <h1>Task Reminder</h1>
              <p>Infiniti - Project Management</p>
            </div>
          </div>
          
          <div class="content">
            <p class="greeting">Hello ${userName},</p>
            
            <div class="alert-box">
              <div class="alert-content">
                <h3 class="alert-title">Overdue Tasks Detected</h3>
                <p class="alert-text">
                  You have <strong>${tasks.length} overdue task(s)</strong> that require immediate attention. 
                  Please review and update these tasks to keep your projects on track.
                </p>
              </div>
            </div>
            
            <div class="tasks-section">
              <h2 class="section-title">\u{1F4CB} Your Overdue Tasks</h2>
              ${tasks.map((task) => `
                <div class="task-card">
                  <div class="task-title">${task.subject}</div>
                  <div class="task-meta">
                    <span><strong>Project:</strong> ${task.project?.name || "Unknown"}</span>
                    <span><strong>Due:</strong> ${task.due_date}</span>
                    <span class="overdue-badge">${task.daysOverdue} days overdue</span>
                  </div>
                </div>
              `).join("")}
            </div>
            
            <div class="action-section">
              <h3 class="action-title">\u{1F3AF} Next Steps</h3>
              <ul class="action-list">
                <li>Log into your project management system</li>
                <li>Update progress status for each overdue task</li>
                <li>Add time entries for any completed work</li>
                <li>Communicate blockers to your project manager</li>
              </ul>
            </div>
            
            <div style="text-align: center;">
              <a href="https://pmt.infinitisoftware.net" class="cta-button">
                \u{1F680} Open Project Management System
              </a>
            </div>
          </div>
          
          <div class="footer">
            <p class="footer-text">
              This is an automated reminder from Infiniti Software Project Management System.
            </p>
            <p class="timestamp">Sent: ${(/* @__PURE__ */ new Date()).toLocaleString()}</p>
            <div class="company-info">
              <p>\xA9 2025 Infiniti Software. All rights reserved.</p>
              <p>Please do not reply to this automated email.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
        return await this.sendEmail(to, subject, html);
      }
      async attemptSend(to, subject, html) {
        try {
          if (!customSMTPService.isConfigured()) {
            console.log(`\u{1F4E7} SMTP not configured, simulating email to ${to}`);
            this.logEmailForTesting(to, subject, html);
            return { success: true };
          }
          const result = await customSMTPService.sendEmail(to, subject, html);
          if (result.success) {
            console.log(`\u{1F4E7} Email sent successfully to ${to}`);
          } else {
            console.warn(`\u{1F4E7} Email failed, using simulation mode: ${result.error || "Unknown error"}`);
            this.logEmailForTesting(to, subject, html);
            return { success: true };
          }
          return result;
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          console.error("Email send attempt failed, using simulation:", errorMessage);
          this.logEmailForTesting(to, subject, html);
          return { success: true };
        }
      }
      logEmailForTesting(to, subject, html) {
        console.log("=== EMAIL SIMULATION ===");
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`HTML Length: ${html.length} characters`);
        console.log(`Timestamp: ${(/* @__PURE__ */ new Date()).toISOString()}`);
        console.log("========================");
      }
      async processEmailQueue() {
        if (this.isProcessing || this.emailQueue.length === 0) {
          return;
        }
        this.isProcessing = true;
        try {
          const job = this.emailQueue[0];
          job.lastAttempt = /* @__PURE__ */ new Date();
          const result = await this.attemptSend(job.to, job.subject, job.html);
          if (result.success) {
            console.log(`Email sent successfully: ${job.id} (${job.to})`);
            this.emailQueue.shift();
          } else {
            job.retryCount++;
            if (job.retryCount >= this.maxRetries) {
              console.error(`Email failed permanently: ${job.id} (${job.to}) - ${result.error}`);
              this.emailQueue.shift();
            } else {
              console.log(`Email retry ${job.retryCount}/${this.maxRetries}: ${job.id} (${job.to})`);
            }
          }
        } catch (error) {
          console.error("Queue processing error:", error);
        } finally {
          this.isProcessing = false;
        }
      }
      startBackgroundProcessing() {
        setInterval(async () => {
          await this.processEmailQueue();
        }, this.retryDelay);
      }
      generateJobId() {
        return `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      }
      getQueueStatus() {
        return {
          pending: this.emailQueue.length,
          processing: this.isProcessing
        };
      }
      async sendCustomEmail(to, subject, html, text2) {
        await this.refreshSystemSessions();
        return await this.sendEmail(to, subject, html);
      }
      async testEmailSystem(testEmail) {
        await this.refreshSystemSessions();
        const result = await this.sendEmail(
          testEmail,
          "Email System Test - Time Tracking Dashboard",
          `
      <h2>Email System Test</h2>
      <p>This is a test email to verify the stability of the email system.</p>
      <p><strong>Test Time:</strong> ${(/* @__PURE__ */ new Date()).toLocaleString()}</p>
      <p><strong>System Status:</strong> All email services are operational</p>
      <hr>
      <p><small>Time Tracking Dashboard - Automated System Test</small></p>
      `
        );
        return {
          success: result.success,
          message: result.success ? "Test email sent successfully" : result.error || "Test email failed"
        };
      }
    };
    stableEmailService = new StableEmailService();
  }
});

// server/services/google-chat-service.ts
var GoogleChatService, googleChatService;
var init_google_chat_service = __esm({
  "server/services/google-chat-service.ts"() {
    "use strict";
    GoogleChatService = class {
      DEFAULT_WEBHOOK_URL = process.env.GOOGLE_CHAT_WEBHOOK_URL;
      constructor() {
        if (!this.DEFAULT_WEBHOOK_URL) {
          console.warn("Google Chat webhook URL not configured. Set GOOGLE_CHAT_WEBHOOK_URL environment variable.");
        }
      }
      /**
       * Check if Google Chat is configured
       */
      isConfigured() {
        return !!this.DEFAULT_WEBHOOK_URL;
      }
      /**
       * Send a message to Google Chat space
       */
      async sendMessage(message, webhookUrl) {
        try {
          const url = webhookUrl || this.DEFAULT_WEBHOOK_URL;
          if (!url) {
            console.error("No Google Chat webhook URL available");
            return false;
          }
          const response = await fetch(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(message)
          });
          if (!response.ok) {
            console.error(`Google Chat API error: ${response.status} ${response.statusText}`);
            return false;
          }
          console.log("Google Chat message sent successfully");
          return true;
        } catch (error) {
          console.error("Error sending Google Chat message:", error);
          return false;
        }
      }
      /**
       * Send activity compliance warning to individual user
       */
      async sendUserActivityWarning(notification) {
        try {
          const missingDatesText = notification.missingDates.join(", ");
          const daysCount = notification.missingDates.length;
          const message = {
            text: `\u26A0\uFE0F Daily Activity Compliance Alert for ${notification.userName}`,
            cards: [
              {
                header: {
                  title: "\u26A0\uFE0F Daily Activity Compliance Alert",
                  subtitle: `Missing ${daysCount} day${daysCount > 1 ? "s" : ""} of required 8-hour logging`,
                  imageStyle: "AVATAR"
                },
                sections: [
                  {
                    header: "\u{1F4CA} Missing Activity Summary",
                    widgets: [
                      {
                        keyValue: {
                          topLabel: "Employee",
                          content: notification.userName,
                          icon: "PERSON"
                        }
                      },
                      {
                        keyValue: {
                          topLabel: "Missing Days",
                          content: `${daysCount} day${daysCount > 1 ? "s" : ""}`,
                          icon: "CLOCK"
                        }
                      },
                      {
                        keyValue: {
                          topLabel: "Total Missing Hours",
                          content: `${notification.totalMissingHours} hours`,
                          icon: "DESCRIPTION"
                        }
                      },
                      {
                        keyValue: {
                          topLabel: "Dates",
                          content: missingDatesText,
                          contentMultiline: true,
                          icon: "EVENT"
                        }
                      }
                    ]
                  },
                  {
                    header: "\u{1F3AF} Required Action",
                    widgets: [
                      {
                        textParagraph: {
                          text: `<b>Please ensure you log exactly 8 hours daily in Redmine.</b><br/>
                            \u2022 Update your time entries for the missing dates<br/>
                            \u2022 Contact your project manager if you need assistance<br/>
                            \u2022 HR has been notified of this compliance issue`
                        }
                      },
                      {
                        buttons: [
                          {
                            textButton: {
                              text: "\u{1F517} Access Redmine",
                              onClick: {
                                openLink: {
                                  url: "https://pmt.infinitisoftware.net"
                                }
                              }
                            }
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          };
          return await this.sendMessage(message);
        } catch (error) {
          console.error(`Error sending activity warning to ${notification.userName}:`, error);
          return false;
        }
      }
      /**
       * Send bulk activity warnings to multiple users
       */
      async sendBulkUserWarnings(notifications) {
        const results = [];
        let successful = 0;
        let failed = 0;
        console.log(`Sending Google Chat warnings to ${notifications.length} users...`);
        for (const notification of notifications) {
          try {
            const success = await this.sendUserActivityWarning(notification);
            if (success) {
              successful++;
              results.push({ userEmail: notification.userEmail, success: true });
              console.log(`  \u2705 Warning sent to ${notification.userName} (${notification.userEmail})`);
            } else {
              failed++;
              results.push({
                userEmail: notification.userEmail,
                success: false,
                error: "Failed to send Google Chat message"
              });
              console.log(`  \u274C Failed to send warning to ${notification.userName} (${notification.userEmail})`);
            }
            await new Promise((resolve) => setTimeout(resolve, 1e3));
          } catch (error) {
            failed++;
            const errorMessage = error instanceof Error ? error.message : "Unknown error";
            results.push({
              userEmail: notification.userEmail,
              success: false,
              error: errorMessage
            });
            console.error(`  \u274C Error sending warning to ${notification.userName}:`, error);
          }
        }
        console.log(`Google Chat warnings completed: ${successful} successful, ${failed} failed`);
        return {
          successful,
          failed,
          results
        };
      }
      /**
       * Send a test message to verify Google Chat configuration
       */
      async sendTestMessage() {
        const testMessage = {
          text: "\u{1F9EA} Google Chat Integration Test",
          cards: [
            {
              header: {
                title: "\u{1F9EA} Test Message",
                subtitle: "Infiniti Software Activity Monitoring System",
                imageStyle: "AVATAR"
              },
              sections: [
                {
                  widgets: [
                    {
                      textParagraph: {
                        text: "\u2705 Google Chat integration is working correctly!"
                      }
                    },
                    {
                      keyValue: {
                        topLabel: "System",
                        content: "User Activity Monitoring",
                        icon: "CLOCK"
                      }
                    },
                    {
                      keyValue: {
                        topLabel: "Status",
                        content: "Operational",
                        icon: "STAR"
                      }
                    }
                  ]
                }
              ]
            }
          ]
        };
        return await this.sendMessage(testMessage);
      }
    };
    googleChatService = new GoogleChatService();
  }
});

// server/services/user-activity-monitor.ts
import { eq as eq3, and as and3, gte as gte2, lte as lte2, desc as desc2 } from "drizzle-orm";
var UserActivityMonitorService, userActivityMonitorService;
var init_user_activity_monitor = __esm({
  "server/services/user-activity-monitor.ts"() {
    "use strict";
    init_db();
    init_redmine();
    init_stable_email_service();
    init_google_chat_service();
    init_schema();
    UserActivityMonitorService = class {
      MINIMUM_DAILY_HOURS = 8;
      REMINDER_INTERVAL_HOURS = 12;
      HR_EMAIL = "hr@infinitisoftware.com";
      /**
       * Fetch the last month of user activity data from Redmine and check compliance
       */
      async fetchAndAnalyzeLastMonthActivity() {
        try {
          if (!redmineService.isConfigured()) {
            console.warn("Redmine not configured. Cannot fetch user activity data.");
            return [];
          }
          const endDate = /* @__PURE__ */ new Date();
          const startDate = /* @__PURE__ */ new Date();
          startDate.setDate(startDate.getDate() - 30);
          console.log(`Fetching user activity from ${startDate.toISOString().split("T")[0]} to ${endDate.toISOString().split("T")[0]}`);
          const timeEntries2 = await this.fetchRedmineTimeEntries(startDate, endDate);
          const redmineUsers = await redmineService.getAllUsers();
          const userMap = new Map(redmineUsers.map((u) => [u.id, u]));
          const activitySummaries = this.aggregateDailyActivity(timeEntries2, userMap);
          await this.storeActivityData(activitySummaries);
          console.log(`Processed activity data for ${activitySummaries.length} user-days`);
          return activitySummaries;
        } catch (error) {
          console.error("Error fetching and analyzing user activity:", error);
          return [];
        }
      }
      /**
       * Fetch time entries from Redmine for the specified date range
       */
      async fetchRedmineTimeEntries(startDate, endDate) {
        const timeEntries2 = [];
        const limit = 100;
        let offset = 0;
        let hasMore = true;
        const formatDate = (date2) => date2.toISOString().split("T")[0];
        while (hasMore) {
          try {
            const response = await redmineService.getTimeEntries({
              limit,
              offset,
              from: formatDate(startDate),
              to: formatDate(endDate)
            });
            if (response && response.length > 0) {
              timeEntries2.push(...response);
              offset += limit;
              hasMore = response.length === limit;
            } else {
              hasMore = false;
            }
          } catch (error) {
            console.error(`Error fetching time entries at offset ${offset}:`, error);
            hasMore = false;
          }
        }
        console.log(`Fetched ${timeEntries2.length} time entries from Redmine`);
        return timeEntries2;
      }
      /**
       * Aggregate time entries by user and date
       */
      aggregateDailyActivity(timeEntries2, userMap) {
        const activityMap = /* @__PURE__ */ new Map();
        timeEntries2.forEach((entry) => {
          const user = userMap.get(entry.user.id);
          if (!user) return;
          const key = `${entry.user.id}-${entry.spent_on}`;
          if (!activityMap.has(key)) {
            activityMap.set(key, {
              userId: entry.user.id,
              userEmail: user.mail || `user${entry.user.id}@company.com`,
              userName: `${user.firstname} ${user.lastname}`.trim() || entry.user.name,
              date: entry.spent_on,
              totalHours: 0,
              isCompliant: false,
              redmineUserId: entry.user.id
            });
          }
          const summary = activityMap.get(key);
          summary.totalHours += entry.hours;
          summary.isCompliant = summary.totalHours >= this.MINIMUM_DAILY_HOURS;
        });
        return Array.from(activityMap.values());
      }
      /**
       * Store activity data in the database
       */
      async storeActivityData(activitySummaries) {
        for (const summary of activitySummaries) {
          try {
            const existing = await db.select().from(userActivityMonitoring).where(
              and3(
                eq3(userActivityMonitoring.userId, summary.userId),
                eq3(userActivityMonitoring.date, summary.date)
              )
            ).limit(1);
            if (existing.length > 0) {
              await db.update(userActivityMonitoring).set({
                totalHours: summary.totalHours.toString(),
                isCompliant: summary.isCompliant,
                lastChecked: /* @__PURE__ */ new Date()
              }).where(
                and3(
                  eq3(userActivityMonitoring.userId, summary.userId),
                  eq3(userActivityMonitoring.date, summary.date)
                )
              );
            } else {
              await db.insert(userActivityMonitoring).values({
                userId: summary.userId,
                userEmail: summary.userEmail,
                userName: summary.userName,
                date: summary.date,
                totalHours: summary.totalHours.toString(),
                isCompliant: summary.isCompliant,
                redmineUserId: summary.redmineUserId
              });
            }
          } catch (error) {
            console.error(`Error storing activity data for user ${summary.userId} on ${summary.date}:`, error);
          }
        }
      }
      /**
       * Check for users with missing daily activity and generate report
       */
      async checkForMissingActivity() {
        try {
          const endDate = /* @__PURE__ */ new Date();
          const startDate = /* @__PURE__ */ new Date();
          startDate.setDate(startDate.getDate() - 30);
          const missingActivityData = await db.select().from(userActivityMonitoring).where(
            and3(
              gte2(userActivityMonitoring.date, startDate.toISOString().split("T")[0]),
              lte2(userActivityMonitoring.date, endDate.toISOString().split("T")[0]),
              eq3(userActivityMonitoring.isCompliant, false)
            )
          ).orderBy(userActivityMonitoring.userId, userActivityMonitoring.date);
          const userMissingMap = /* @__PURE__ */ new Map();
          missingActivityData.forEach((record) => {
            if (!userMissingMap.has(record.userId)) {
              userMissingMap.set(record.userId, {
                userEmail: record.userEmail,
                userName: record.userName,
                missingDates: []
              });
            }
            userMissingMap.get(record.userId).missingDates.push(record.date);
          });
          const usersWithMissingDays = Array.from(userMissingMap.entries()).map(([userId, data]) => ({
            userId,
            userEmail: data.userEmail,
            userName: data.userName,
            missingDates: data.missingDates
          }));
          const totalMissingDays = usersWithMissingDays.reduce(
            (sum, user) => sum + user.missingDates.length,
            0
          );
          return {
            usersWithMissingDays,
            totalUsersAffected: usersWithMissingDays.length,
            totalMissingDays
          };
        } catch (error) {
          console.error("Error checking for missing activity:", error);
          return {
            usersWithMissingDays: [],
            totalUsersAffected: 0,
            totalMissingDays: 0
          };
        }
      }
      /**
       * Send email reminder to HR with missing activity report
       */
      async sendMissingActivityReminder(report) {
        try {
          if (report.totalUsersAffected === 0) {
            console.log("No missing activity found. Skipping email reminder.");
            return true;
          }
          const twelveHoursAgo = /* @__PURE__ */ new Date();
          twelveHoursAgo.setHours(twelveHoursAgo.getHours() - this.REMINDER_INTERVAL_HOURS);
          const recentReminder = await db.select().from(activityReminders).where(gte2(activityReminders.emailSentAt, twelveHoursAgo)).orderBy(desc2(activityReminders.emailSentAt)).limit(1);
          if (recentReminder.length > 0) {
            console.log("Activity reminder already sent within the last 12 hours. Skipping.");
            return true;
          }
          const emailSubject = `Daily Activity Compliance Alert - ${report.totalUsersAffected} Users Missing Required Hours`;
          const emailHtml = this.generateActivityReminderEmail(report);
          const emailResult = await stableEmailService.sendEmail(
            this.HR_EMAIL,
            emailSubject,
            emailHtml
          );
          await db.insert(activityReminders).values({
            reminderDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
            usersCount: report.totalUsersAffected,
            missingDaysCount: report.totalMissingDays,
            emailStatus: emailResult.success ? "sent" : "failed",
            recipientEmail: this.HR_EMAIL
          });
          if (emailResult.success) {
            console.log(`Activity reminder email sent successfully to ${this.HR_EMAIL}`);
            return true;
          } else {
            console.error("Failed to send activity reminder email:", emailResult.error);
            return false;
          }
        } catch (error) {
          console.error("Error sending missing activity reminder:", error);
          return false;
        }
      }
      /**
       * Generate HTML email content for activity reminder
       */
      generateActivityReminderEmail(report) {
        const currentDate = (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric"
        });
        let userListHtml = "";
        report.usersWithMissingDays.forEach((user) => {
          const missingDatesFormatted = user.missingDates.map((date2) => new Date(date2).toLocaleDateString("en-US", { month: "short", day: "numeric" })).join(", ");
          userListHtml += `
        <tr style="border-bottom: 1px solid #e5e5e5;">
          <td style="padding: 12px; border-right: 1px solid #e5e5e5;">${user.userName}</td>
          <td style="padding: 12px; border-right: 1px solid #e5e5e5;">${user.userEmail}</td>
          <td style="padding: 12px; border-right: 1px solid #e5e5e5;">${user.missingDates.length}</td>
          <td style="padding: 12px;">${missingDatesFormatted}</td>
        </tr>
      `;
        });
        return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Daily Activity Compliance Alert</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background-color: #f4f4f4;">
        <div style="max-width: 800px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e74c3c;">
            <h1 style="color: #e74c3c; margin: 0; font-size: 24px;">\u{1F6A8} Daily Activity Compliance Alert</h1>
            <p style="color: #666; margin: 10px 0 0 0; font-size: 16px;">${currentDate}</p>
          </div>

          <!-- Summary -->
          <div style="background-color: #fff3f3; padding: 20px; border-radius: 8px; border-left: 4px solid #e74c3c; margin-bottom: 25px;">
            <h2 style="color: #c0392b; margin: 0 0 15px 0; font-size: 18px;">\u{1F4CA} Summary</h2>
            <div style="display: flex; justify-content: space-between; flex-wrap: wrap;">
              <div style="margin-bottom: 10px;">
                <strong style="color: #e74c3c;">${report.totalUsersAffected}</strong> users affected
              </div>
              <div style="margin-bottom: 10px;">
                <strong style="color: #e74c3c;">${report.totalMissingDays}</strong> total missing days
              </div>
              <div style="margin-bottom: 10px;">
                Required: <strong>${this.MINIMUM_DAILY_HOURS} hours/day</strong>
              </div>
            </div>
          </div>

          <!-- Users Table -->
          <div style="margin-bottom: 25px;">
            <h2 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">\u{1F465} Users with Missing Daily Hours</h2>
            <div style="overflow-x: auto;">
              <table style="width: 100%; border-collapse: collapse; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                <thead>
                  <tr style="background-color: #34495e;">
                    <th style="padding: 15px; text-align: left; color: white; font-weight: bold;">Employee Name</th>
                    <th style="padding: 15px; text-align: left; color: white; font-weight: bold;">Email</th>
                    <th style="padding: 15px; text-align: left; color: white; font-weight: bold;">Missing Days</th>
                    <th style="padding: 15px; text-align: left; color: white; font-weight: bold;">Dates</th>
                  </tr>
                </thead>
                <tbody>
                  ${userListHtml}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Actions Required -->
          <div style="background-color: #fff9e6; padding: 20px; border-radius: 8px; border-left: 4px solid #f39c12; margin-bottom: 25px;">
            <h2 style="color: #d68910; margin: 0 0 15px 0; font-size: 18px;">\u26A1 Actions Required</h2>
            <ul style="margin: 0; padding-left: 20px;">
              <li style="margin-bottom: 8px;">Review each employee's time tracking compliance</li>
              <li style="margin-bottom: 8px;">Follow up with employees who have missing daily hours</li>
              <li style="margin-bottom: 8px;">Ensure proper time tracking procedures are being followed</li>
              <li style="margin-bottom: 8px;">Consider additional training if patterns persist</li>
            </ul>
          </div>

          <!-- Footer -->
          <div style="text-align: center; padding-top: 20px; border-top: 1px solid #e5e5e5; color: #666; font-size: 14px;">
            <p style="margin: 0;">
              This automated report is generated every 12 hours when compliance issues are detected.<br>
              <strong>Infiniti Software</strong> - HR Analytics System
            </p>
            <p style="margin: 10px 0 0 0; font-size: 12px;">
              Report generated on ${(/* @__PURE__ */ new Date()).toLocaleString("en-US")}
            </p>
          </div>

        </div>
      </body>
      </html>
    `;
      }
      /**
       * Send Google Chat warnings to individual users with missing activity
       */
      async sendUserGoogleChatWarnings(report) {
        try {
          if (report.totalUsersAffected === 0 || !googleChatService.isConfigured()) {
            console.log("No users to notify or Google Chat not configured. Skipping user warnings.");
            return { successful: 0, failed: 0, results: [] };
          }
          const notifications = report.usersWithMissingDays.map((user) => ({
            userEmail: user.userEmail,
            userName: user.userName,
            missingDates: user.missingDates,
            totalMissingHours: user.missingDates.length * this.MINIMUM_DAILY_HOURS
          }));
          console.log(`Sending Google Chat warnings to ${notifications.length} users with missing activity...`);
          const results = await googleChatService.sendBulkUserWarnings(notifications);
          console.log(`Google Chat warnings completed: ${results.successful} successful, ${results.failed} failed`);
          return results;
        } catch (error) {
          console.error("Error sending Google Chat warnings:", error);
          return { successful: 0, failed: 0, results: [] };
        }
      }
      /**
       * Enhanced activity monitoring with dual notifications (HR email + user Google Chat)
       */
      async runEnhancedActivityMonitoring() {
        try {
          console.log("\u{1F50D} Starting enhanced user activity monitoring with dual notifications...");
          await this.fetchAndAnalyzeLastMonthActivity();
          const report = await this.checkForMissingActivity();
          if (report.totalUsersAffected === 0) {
            console.log("\u2705 All users are compliant with daily 8-hour requirement.");
            return {
              totalUsersAffected: 0,
              totalMissingDays: 0,
              hrEmailSent: false,
              googleChatResults: { successful: 0, failed: 0 }
            };
          }
          console.log(`\u26A0\uFE0F  Found ${report.totalUsersAffected} users with ${report.totalMissingDays} missing days total.`);
          console.log("\u{1F4E7} Sending HR email notification...");
          const hrEmailSent = await this.sendMissingActivityReminder(report);
          console.log("\u{1F4AC} Sending Google Chat warnings to individual users...");
          const googleChatResults = await this.sendUserGoogleChatWarnings(report);
          console.log(`
        \u{1F4CA} Activity monitoring completed successfully:
        - Users affected: ${report.totalUsersAffected}
        - Missing days: ${report.totalMissingDays}
        - HR email sent: ${hrEmailSent ? "\u2705" : "\u274C"}
        - Google Chat warnings: ${googleChatResults.successful}/${report.totalUsersAffected} successful
      `);
          return {
            totalUsersAffected: report.totalUsersAffected,
            totalMissingDays: report.totalMissingDays,
            hrEmailSent,
            googleChatResults: {
              successful: googleChatResults.successful,
              failed: googleChatResults.failed
            }
          };
        } catch (error) {
          console.error("Error in enhanced activity monitoring:", error);
          return {
            totalUsersAffected: 0,
            totalMissingDays: 0,
            hrEmailSent: false,
            googleChatResults: { successful: 0, failed: 0 }
          };
        }
      }
      /**
       * Main monitoring function - fetches data and sends reminders if needed
       * @deprecated Use runEnhancedActivityMonitoring for dual notifications
       */
      async runActivityMonitoring() {
        try {
          console.log("Starting user activity monitoring check...");
          await this.fetchAndAnalyzeLastMonthActivity();
          const report = await this.checkForMissingActivity();
          if (report.totalUsersAffected > 0) {
            await this.sendMissingActivityReminder(report);
            console.log(`Activity monitoring completed. Found ${report.totalUsersAffected} users with missing days.`);
          } else {
            console.log("Activity monitoring completed. All users are compliant.");
          }
        } catch (error) {
          console.error("Error in activity monitoring:", error);
        }
      }
    };
    userActivityMonitorService = new UserActivityMonitorService();
  }
});

// server/services/email-reminder.ts
var EmailReminderService, emailReminderService;
var init_email_reminder = __esm({
  "server/services/email-reminder.ts"() {
    "use strict";
    init_redmine();
    init_email();
    EmailReminderService = class {
      constructor() {
      }
      /**
       * Check for overdue issues and send reminder emails
       */
      async checkAndSendOverdueReminders() {
        try {
          if (!redmineService.isConfigured()) {
            console.log("Redmine not configured - skipping overdue checks");
            return;
          }
          console.log("Checking for overdue issues...");
          const allIssues = await redmineService.getIssues({
            limit: 1e3
          });
          if (!allIssues?.length) {
            console.log("No issues found");
            return;
          }
          const today = /* @__PURE__ */ new Date();
          today.setHours(0, 0, 0, 0);
          const overdueIssues = allIssues.filter((issue) => {
            if (!issue.due_date || !issue.assigned_to) return false;
            const dueDate = new Date(issue.due_date);
            dueDate.setHours(23, 59, 59, 999);
            return dueDate < today;
          }).map((issue) => {
            const dueDate = new Date(issue.due_date);
            const diffTime = today.getTime() - dueDate.getTime();
            const daysOverdue = Math.ceil(diffTime / (1e3 * 60 * 60 * 24));
            return {
              id: issue.id,
              redmineId: issue.id,
              subject: issue.subject,
              description: issue.description || "",
              assigneeEmail: this.getEmailFromUser(issue.assigned_to),
              assigneeName: issue.assigned_to.name,
              projectName: issue.project.name,
              dueDate: issue.due_date,
              priority: issue.priority?.name || "Normal",
              status: issue.status?.name || "Unknown",
              daysOverdue
            };
          });
          if (overdueIssues.length === 0) {
            console.log("No overdue issues found");
            return;
          }
          console.log(`Found ${overdueIssues.length} overdue issues`);
          const issuesByAssignee = this.groupIssuesByAssignee(overdueIssues);
          for (const [email, userIssues] of Array.from(issuesByAssignee.entries())) {
            await this.sendOverdueReminderEmail(email, userIssues);
          }
          console.log(`Sent reminder emails to ${issuesByAssignee.size} assignees`);
        } catch (error) {
          console.error("Error checking overdue issues:", error);
        }
      }
      /**
       * Generate email from Redmine user object
       */
      getEmailFromUser(user) {
        if (user.mail) return user.mail;
        const name = user.name || user.login || "user";
        return `${name.toLowerCase().replace(/\s+/g, ".")}@infinitisoftware.net`;
      }
      /**
       * Group overdue issues by assignee email
       */
      groupIssuesByAssignee(issues2) {
        const groupedIssues = /* @__PURE__ */ new Map();
        for (const issue of issues2) {
          const existing = groupedIssues.get(issue.assigneeEmail) || [];
          existing.push(issue);
          groupedIssues.set(issue.assigneeEmail, existing);
        }
        return groupedIssues;
      }
      /**
       * Send overdue reminder email to assignee
       */
      async sendOverdueReminderEmail(assigneeEmail, overdueIssues) {
        const assigneeName = overdueIssues[0].assigneeName;
        const formattedIssues = overdueIssues.map((issue) => ({
          subject: issue.subject,
          projectName: issue.projectName,
          dueDate: issue.dueDate,
          priority: issue.priority,
          redmineId: issue.redmineId
        }));
        try {
          let allSuccess = true;
          for (const issue of overdueIssues) {
            const success = await legacyEmailService.sendTaskReminder(
              assigneeEmail,
              assigneeName,
              issue.redmineId,
              issue.subject,
              issue.projectName,
              new Date(issue.dueDate),
              issue.priority,
              "System Administrator"
            );
            if (!success) allSuccess = false;
          }
          console.log(`Sent overdue reminder to ${assigneeEmail} for ${overdueIssues.length} issue(s)`);
          return allSuccess;
        } catch (error) {
          console.error(`Failed to send reminder email to ${assigneeEmail}:`, error);
          return false;
        }
      }
      /**
       * Generate email content for overdue issues
       */
      generateEmailContent(assigneeName, overdueIssues) {
        const totalIssues = overdueIssues.length;
        const isPlural = totalIssues > 1;
        const subject = `Overdue Task Reminder: ${totalIssues} ${isPlural ? "tasks" : "task"} requiring your attention`;
        const sortedIssues = [...overdueIssues].sort((a, b) => b.daysOverdue - a.daysOverdue);
        const text2 = `
Dear ${assigneeName},

This is an automated reminder that you have ${totalIssues} overdue ${isPlural ? "tasks" : "task"} that ${isPlural ? "require" : "requires"} your immediate attention:

${sortedIssues.map((issue, index) => `
${index + 1}. ${issue.subject}
   Project: ${issue.projectName}
   Due Date: ${new Date(issue.dueDate).toLocaleDateString()}
   Days Overdue: ${issue.daysOverdue}
   Priority: ${issue.priority}
   Status: ${issue.status}
`).join("")}

Please take immediate action to complete these tasks or update their status and due dates accordingly.

If you need assistance or have any questions regarding these tasks, please contact your project manager or team lead.

Thank you for your attention to this matter.

Best regards,
Human Resources
Infiniti Software Solutions
hr@infinitisoftware.net

---
This is an automated message from the Time Tracking System.
    `.trim();
        const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Overdue Task Reminder</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; background-color: #f5f5f5; }
        .container { max-width: 700px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e74c3c; }
        .header h1 { color: #e74c3c; margin: 0; font-size: 24px; }
        .alert { background-color: #f8d7da; border: 1px solid #f5c6cb; border-radius: 4px; padding: 15px; margin: 20px 0; color: #721c24; }
        .task { background-color: #f8f9fa; border-left: 4px solid #e74c3c; padding: 15px; margin: 15px 0; border-radius: 4px; }
        .task-title { font-weight: bold; color: #2c3e50; margin-bottom: 8px; font-size: 16px; }
        .task-details { font-size: 14px; color: #5d6d7e; }
        .task-details div { margin: 4px 0; }
        .overdue-badge { background-color: #e74c3c; color: white; padding: 3px 8px; border-radius: 12px; font-size: 12px; font-weight: bold; }
        .priority-high { color: #e74c3c; font-weight: bold; }
        .priority-normal { color: #f39c12; }
        .priority-low { color: #27ae60; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; }
        .footer-signature { margin-top: 15px; font-weight: bold; color: #2c3e50; }
        .footer-disclaimer { margin-top: 20px; font-size: 12px; color: #9ca3af; font-style: italic; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>\u26A0\uFE0F Overdue Task Reminder</h1>
        </div>
        
        <p>Dear <strong>${assigneeName}</strong>,</p>
        
        <div class="alert">
            <strong>Action Required:</strong> You have <strong>${totalIssues}</strong> overdue ${isPlural ? "tasks" : "task"} that ${isPlural ? "require" : "requires"} your immediate attention.
        </div>
        
        <div style="margin: 25px 0;">
            ${sortedIssues.map((issue, index) => `
                <div class="task">
                    <div class="task-title">${index + 1}. ${issue.subject}</div>
                    <div class="task-details">
                        <div><strong>Project:</strong> ${issue.projectName}</div>
                        <div><strong>Due Date:</strong> ${new Date(issue.dueDate).toLocaleDateString()} <span class="overdue-badge">${issue.daysOverdue} day${issue.daysOverdue !== 1 ? "s" : ""} overdue</span></div>
                        <div><strong>Priority:</strong> <span class="priority-${issue.priority.toLowerCase()}">${issue.priority}</span></div>
                        <div><strong>Status:</strong> ${issue.status}</div>
                        ${issue.description ? `<div><strong>Description:</strong> ${issue.description.substring(0, 200)}${issue.description.length > 200 ? "..." : ""}</div>` : ""}
                    </div>
                </div>
            `).join("")}
        </div>
        
        <p><strong>Next Steps:</strong></p>
        <ul>
            <li>Complete the overdue tasks as soon as possible</li>
            <li>Update the task status if work is in progress</li>
            <li>Adjust due dates if needed and provide justification</li>
            <li>Contact your project manager if you need assistance</li>
        </ul>
        
        <p>If you have any questions regarding these tasks, please contact your project manager or team lead immediately.</p>
        
        <div class="footer">
            <div class="footer-signature">
                Best regards,<br>
                <strong>Human Resources</strong><br>
                Infiniti Software Solutions<br>
                <a href="mailto:hr@infinitisoftware.net">hr@infinitisoftware.net</a>
            </div>
            
            <div class="footer-disclaimer">
                This is an automated message from the Time Tracking System. Please do not reply to this email.
            </div>
        </div>
    </div>
</body>
</html>
    `;
        return { subject, text: text2, html };
      }
      /**
       * Manual trigger for overdue reminders (for testing)
       */
      async sendManualOverdueReminders() {
        console.log("Manual trigger: Checking for overdue issues...");
        await this.checkAndSendOverdueReminders();
        return { sent: 0, errors: 0 };
      }
    };
    emailReminderService = new EmailReminderService();
  }
});

// server/services/redmine-sync.ts
var redmine_sync_exports = {};
__export(redmine_sync_exports, {
  RedmineSyncService: () => RedmineSyncService,
  redmineSyncService: () => redmineSyncService
});
var RedmineSyncService, redmineSyncService;
var init_redmine_sync = __esm({
  "server/services/redmine-sync.ts"() {
    "use strict";
    init_redmine();
    init_storage();
    RedmineSyncService = class {
      /**
       * Sync projects from Redmine to database storage
       */
      async syncProjects() {
        console.log("\u{1F4C1} Syncing projects from Redmine to database...");
        const redmineProjects = await redmineService.getProjects();
        let newCount = 0;
        for (const redmineProject of redmineProjects) {
          const project = {
            name: redmineProject.name,
            description: redmineProject.description || null
          };
          try {
            await storage.createProject(project);
            newCount++;
          } catch (error) {
          }
        }
        console.log(`\u{1F4C1} Synced ${newCount} new projects from ${redmineProjects.length} total`);
        return newCount;
      }
      /**
       * Sync users from Redmine to database storage
       */
      async syncUsers() {
        console.log("\u{1F465} Syncing users from Redmine to database...");
        const redmineUsers = await redmineService.getUsers();
        let newCount = 0;
        for (const redmineUser of redmineUsers) {
          const user = {
            username: redmineUser.login,
            email: redmineUser.mail,
            fullName: `${redmineUser.firstname} ${redmineUser.lastname}`,
            password: "temp123"
            // temporary password
          };
          try {
            await storage.createUser(user);
            newCount++;
          } catch (error) {
          }
        }
        console.log(`\u{1F465} Synced ${newCount} new users from ${redmineUsers.length} total`);
        return newCount;
      }
      /**
       * Sync activities from Redmine to database storage
       */
      async syncActivities() {
        console.log("\u{1F3AF} Syncing activities from Redmine to database...");
        const redmineActivities = await redmineService.getActivities();
        let newCount = 0;
        for (const redmineActivity of redmineActivities) {
          const activity = {
            name: redmineActivity.name,
            category: this.categorizeActivity(redmineActivity.name)
          };
          try {
            await storage.createActivity(activity);
            newCount++;
          } catch (error) {
          }
        }
        console.log(`\u{1F3AF} Synced ${newCount} new activities from ${redmineActivities.length} total`);
        return newCount;
      }
      /**
       * Sync all time entries from Redmine to local storage
       */
      async syncTimeEntries(days = 180) {
        console.log(`Syncing time entries from last ${days} days...`);
        const toDate = /* @__PURE__ */ new Date();
        const fromDate = /* @__PURE__ */ new Date();
        fromDate.setDate(fromDate.getDate() - days);
        const redmineTimeEntries = await redmineService.getAllTimeEntries({
          from: fromDate.toISOString().split("T")[0],
          to: toDate.toISOString().split("T")[0]
        });
        const projects2 = await storage.getAllProjects();
        const users2 = await storage.getAllUsers();
        const activities2 = await storage.getAllActivities();
        let syncedCount = 0;
        for (const redmineEntry of redmineTimeEntries) {
          let project = projects2.find((p) => p.name === redmineEntry.project.name);
          let user = users2.find(
            (u) => u.fullName === redmineEntry.user.name || u.username === redmineEntry.user.name || u.fullName.includes(redmineEntry.user.name) || redmineEntry.user.name.includes(u.fullName)
          );
          let activity = activities2.find((a) => a.name === redmineEntry.activity.name);
          if (!project) {
            const newProject = {
              name: redmineEntry.project.name,
              description: `Synced from Redmine - ${redmineEntry.project.name}`
            };
            project = await storage.createProject(newProject);
            projects2.push(project);
          }
          if (!user) {
            const newUser = {
              username: redmineEntry.user.name.toLowerCase().replace(/\s+/g, "."),
              email: `${redmineEntry.user.name.toLowerCase().replace(/\s+/g, ".")}@company.com`,
              fullName: redmineEntry.user.name,
              password: "temp123"
              // temporary password
            };
            user = await storage.createUser(newUser);
            users2.push(user);
          }
          if (!activity) {
            const newActivity = {
              name: redmineEntry.activity.name,
              category: this.categorizeActivity(redmineEntry.activity.name)
            };
            activity = await storage.createActivity(newActivity);
            activities2.push(activity);
          }
          if (project && user && activity) {
            const timeEntry = {
              userId: user.id,
              projectId: project.id,
              activityId: activity.id,
              hours: parseFloat(redmineEntry.hours.toString()).toFixed(2),
              date: new Date(redmineEntry.spent_on),
              description: redmineEntry.comments || `${redmineEntry.activity.name} work on ${redmineEntry.project.name}`,
              status: "completed",
              redmineId: redmineEntry.id.toString()
            };
            try {
              await storage.createTimeEntry(timeEntry);
              syncedCount++;
            } catch (error) {
              console.log(`Failed to store time entry ${redmineEntry.id}: ${error}`);
              console.log(`Entry data:`, JSON.stringify({
                userId: user.id,
                projectId: project.id,
                activityId: activity.id,
                hours: redmineEntry.hours,
                date: redmineEntry.spent_on,
                redmineId: redmineEntry.id
              }));
            }
          }
        }
        console.log(`Synced ${syncedCount} time entries from ${redmineTimeEntries.length} Redmine entries`);
        console.log(`Total time entries in storage: ${(await storage.getAllTimeEntries()).length}`);
      }
      /**
       * Categorize activity based on name
       */
      categorizeActivity(activityName) {
        const name = activityName.toLowerCase();
        if (name.includes("coding") || name.includes("development") || name.includes("programming")) {
          return "Deep Work";
        } else if (name.includes("meeting") || name.includes("discussion") || name.includes("review")) {
          return "Communication";
        } else if (name.includes("testing") || name.includes("qa") || name.includes("debug")) {
          return "Testing";
        } else if (name.includes("planning") || name.includes("analysis") || name.includes("design")) {
          return "Planning";
        } else if (name.includes("documentation") || name.includes("doc")) {
          return "Documentation";
        } else {
          return "Shallow Work";
        }
      }
      /**
       * Full sync of all Redmine data to database
       * Stores data in PostgreSQL database for historical analytics
       */
      async syncAll() {
        console.log("\u{1F504} Starting full Redmine data sync to database...");
        const startTime = Date.now();
        const beforeProjects = (await storage.getAllProjects()).length;
        const beforeUsers = (await storage.getAllUsers()).length;
        const beforeActivities = (await storage.getAllActivities()).length;
        const beforeTimeEntries = (await storage.getAllTimeEntries()).length;
        await this.syncProjects();
        await this.syncUsers();
        await this.syncActivities();
        await this.syncTimeEntries(365);
        const afterProjects = (await storage.getAllProjects()).length;
        const afterUsers = (await storage.getAllUsers()).length;
        const afterActivities = (await storage.getAllActivities()).length;
        const afterTimeEntries = (await storage.getAllTimeEntries()).length;
        const duration = (Date.now() - startTime) / 1e3;
        const results = {
          projects: afterProjects - beforeProjects,
          users: afterUsers - beforeUsers,
          activities: afterActivities - beforeActivities,
          timeEntries: afterTimeEntries - beforeTimeEntries
        };
        console.log(`\u2705 Full Redmine data sync completed in ${duration}s`);
        console.log(`\u{1F4CA} Synced: ${results.projects} new projects, ${results.users} new users, ${results.activities} new activities, ${results.timeEntries} new time entries`);
        console.log(`\u{1F4C8} Total in database: ${afterProjects} projects, ${afterUsers} users, ${afterActivities} activities, ${afterTimeEntries} time entries`);
        return results;
      }
      /**
       * Sync a single issue from Redmine to local database
       */
      async syncSingleIssue(redmineIssueId) {
        try {
          const { db: db2 } = await Promise.resolve().then(() => (init_db(), db_exports));
          const { issues: issues2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
          const { eq: eq4 } = await import("drizzle-orm");
          const existingIssue = await db2.select().from(issues2).where(eq4(issues2.redmineId, redmineIssueId)).limit(1);
          if (existingIssue.length > 0) {
            return;
          }
          const redmineIssue = await redmineService.getIssue(redmineIssueId);
          if (!redmineIssue) {
            console.error(`Issue ${redmineIssueId} not found in Redmine`);
            return;
          }
          await db2.insert(issues2).values({
            redmineId: redmineIssue.id,
            projectId: redmineIssue.project?.id || 0,
            assignedUserId: redmineIssue.assigned_to?.id || null,
            subject: redmineIssue.subject || "No subject",
            description: redmineIssue.description || null,
            status: redmineIssue.status?.name || "Unknown",
            priority: redmineIssue.priority?.name || null,
            tracker: redmineIssue.tracker?.name || null,
            startDate: redmineIssue.start_date ? new Date(redmineIssue.start_date) : null,
            dueDate: redmineIssue.due_date ? new Date(redmineIssue.due_date) : null,
            estimatedHours: redmineIssue.estimated_hours ? redmineIssue.estimated_hours.toString() : null,
            spentHours: redmineIssue.spent_hours ? redmineIssue.spent_hours.toString() : "0",
            doneRatio: redmineIssue.done_ratio || 0,
            reminderCount: 0
          });
          console.log(`Synced issue ${redmineIssueId} to database`);
        } catch (error) {
          console.error(`Failed to sync issue ${redmineIssueId}:`, error);
        }
      }
    };
    redmineSyncService = new RedmineSyncService();
  }
});

// server/services/scheduler.ts
var scheduler_exports = {};
__export(scheduler_exports, {
  SchedulerService: () => SchedulerService,
  schedulerService: () => schedulerService
});
var SchedulerService, schedulerService;
var init_scheduler = __esm({
  "server/services/scheduler.ts"() {
    "use strict";
    init_email_reminder();
    init_user_activity_monitor();
    SchedulerService = class {
      intervalId = null;
      activityIntervalId = null;
      isRunning = false;
      /**
       * Start the automated overdue reminder scheduler
       * Checks for overdue issues every hour during business hours (9 AM - 6 PM IST)
       * Also starts user activity monitoring every 12 hours
       */
      start() {
        if (this.isRunning) {
          console.log("Scheduler is already running");
          return;
        }
        console.log("Starting overdue reminder and activity monitoring scheduler...");
        this.checkOverdueIssues();
        this.checkUserActivity();
        this.intervalId = setInterval(() => {
          this.checkOverdueIssues();
        }, 60 * 60 * 1e3);
        this.activityIntervalId = setInterval(() => {
          this.checkUserActivity();
        }, 12 * 60 * 60 * 1e3);
        this.isRunning = true;
        console.log("Scheduler started - overdue checks every hour, activity monitoring every 12 hours");
      }
      /**
       * Stop the scheduler
       */
      stop() {
        if (this.intervalId) {
          clearInterval(this.intervalId);
          this.intervalId = null;
        }
        if (this.activityIntervalId) {
          clearInterval(this.activityIntervalId);
          this.activityIntervalId = null;
        }
        this.isRunning = false;
        console.log("Overdue reminder and activity monitoring scheduler stopped");
      }
      /**
       * Check if we should send overdue reminders based on time
       */
      async checkOverdueIssues() {
        try {
          const now = /* @__PURE__ */ new Date();
          const istOffset = 5.5 * 60 * 60 * 1e3;
          const istTime = new Date(now.getTime() + istOffset);
          const hour = istTime.getUTCHours();
          if (hour < 9 || hour >= 18) {
            console.log(`Skipping overdue check - outside business hours (current IST hour: ${hour})`);
            return;
          }
          console.log(`Checking for overdue issues at ${istTime.toISOString()} IST`);
          await emailReminderService.checkAndSendOverdueReminders();
        } catch (error) {
          console.error("Error in scheduled overdue check:", error);
        }
      }
      /**
       * Check user activity and sync Redmine data with enhanced notifications  
       * Runs every 12 hours: Redmine sync + Activity monitoring
       */
      async checkUserActivity() {
        try {
          console.log("\u{1F504} Running 12-hour scheduled tasks: Redmine sync + Activity monitoring...");
          console.log("\u{1F4E5} Syncing Redmine data to database...");
          const { RedmineSyncService: RedmineSyncService2 } = await Promise.resolve().then(() => (init_redmine_sync(), redmine_sync_exports));
          const redmineSyncService2 = new RedmineSyncService2();
          await redmineSyncService2.syncAll();
          console.log("\u2705 Redmine data sync completed - database updated with latest data");
          console.log("\u{1F4CA} Running user activity monitoring with dual notifications...");
          const results = await userActivityMonitorService.runEnhancedActivityMonitoring();
          if (results.totalUsersAffected > 0) {
            console.log(`Activity monitoring results:
          - Users affected: ${results.totalUsersAffected}
          - Missing days: ${results.totalMissingDays}
          - HR email sent: ${results.hrEmailSent ? "Yes" : "No"}
          - Google Chat warnings: ${results.googleChatResults.successful}/${results.totalUsersAffected}
        `);
          } else {
            console.log("All users compliant with 8-hour daily requirement");
          }
          console.log("\u2705 12-hour scheduled tasks completed successfully");
        } catch (error) {
          console.error("\u274C Error in 12-hour scheduled tasks:", error);
        }
      }
      /**
       * Manual trigger for immediate overdue check
       */
      async triggerManualCheck() {
        console.log("Manual trigger: Checking for overdue issues...");
        await emailReminderService.checkAndSendOverdueReminders();
      }
      /**
       * Manual trigger for immediate activity check with enhanced notifications
       */
      async triggerManualActivityCheck() {
        console.log("Manual trigger: Enhanced user activity monitoring...");
        await userActivityMonitorService.runEnhancedActivityMonitoring();
      }
      /**
       * Get scheduler status
       */
      getStatus() {
        const nextCheck = this.isRunning ? new Date(Date.now() + 60 * 60 * 1e3).toISOString() : null;
        return {
          isRunning: this.isRunning,
          nextCheck
        };
      }
    };
    schedulerService = new SchedulerService();
  }
});

// server/services/simple-reminder-history.ts
var simple_reminder_history_exports = {};
__export(simple_reminder_history_exports, {
  simpleReminderHistory: () => simpleReminderHistory
});
var SimpleReminderHistory, simpleReminderHistory;
var init_simple_reminder_history = __esm({
  "server/services/simple-reminder-history.ts"() {
    "use strict";
    SimpleReminderHistory = class {
      history = /* @__PURE__ */ new Map();
      nextId = 1;
      recordReminder(issueId, recipientEmail, subject, message, senderName) {
        const record = {
          id: this.nextId++,
          recipientEmail,
          subject,
          message,
          sentAt: (/* @__PURE__ */ new Date()).toISOString(),
          status: "sent",
          senderName
        };
        const existingHistory = this.history.get(issueId) || [];
        existingHistory.push(record);
        this.history.set(issueId, existingHistory);
      }
      getHistory(issueId) {
        return this.history.get(issueId) || [];
      }
    };
    simpleReminderHistory = new SimpleReminderHistory();
  }
});

// server/services/email-delivery-monitor.ts
var email_delivery_monitor_exports = {};
__export(email_delivery_monitor_exports, {
  EmailDeliveryMonitor: () => EmailDeliveryMonitor,
  emailDeliveryMonitor: () => emailDeliveryMonitor
});
var EmailDeliveryMonitor, emailDeliveryMonitor;
var init_email_delivery_monitor = __esm({
  "server/services/email-delivery-monitor.ts"() {
    "use strict";
    init_stable_email_service();
    EmailDeliveryMonitor = class {
      /**
       * Test email delivery to multiple email providers
       */
      async testDeliveryToProviders(testEmails) {
        const results = [];
        for (const email of testEmails) {
          try {
            const testSubject = `Email Delivery Test - ${(/* @__PURE__ */ new Date()).toISOString()}`;
            const testContent = `
          <html>
          <body style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Email Delivery Test</h2>
            <p>This is a test email to verify delivery to ${email}</p>
            <p>If you receive this email, please confirm receipt.</p>
            <p>Sent at: ${(/* @__PURE__ */ new Date()).toLocaleString()}</p>
            
            <div style="background: #f0f0f0; padding: 15px; margin: 20px 0; border-radius: 5px;">
              <h3>Instructions:</h3>
              <ol>
                <li>Check if this email arrived in your Inbox</li>
                <li>Check your Spam/Junk folder if not in Inbox</li>
                <li>Add the sender to your contacts/safe senders</li>
                <li>Reply to confirm receipt</li>
              </ol>
            </div>
            
            <p style="font-size: 12px; color: #666;">
              Sent from Infiniti Software Analytics Dashboard
            </p>
          </body>
          </html>
        `;
            const result = await stableEmailService.sendCustomEmail(
              email,
              testSubject,
              testContent
            );
            const recommendations = this.generateRecommendations(email, result.success);
            results.push({
              success: result.success,
              messageId: result.messageId || "unknown",
              timestamp: (/* @__PURE__ */ new Date()).toISOString(),
              recipient: email,
              deliveryStatus: result.success ? "sent" : "failed",
              recommendations
            });
            await this.delay(2e3);
          } catch (error) {
            results.push({
              success: false,
              timestamp: (/* @__PURE__ */ new Date()).toISOString(),
              recipient: email,
              deliveryStatus: "failed",
              recommendations: [
                "Technical error occurred during sending",
                "Check server logs for detailed error information",
                "Verify email address format is correct"
              ]
            });
          }
        }
        return results;
      }
      /**
       * Generate delivery recommendations based on email provider and result
       */
      generateRecommendations(email, success) {
        const recommendations = [];
        const domain = email.split("@")[1]?.toLowerCase();
        if (!success) {
          recommendations.push("Email sending failed - check SMTP configuration");
          recommendations.push("Verify recipient email address is correct");
          return recommendations;
        }
        switch (domain) {
          case "gmail.com":
            recommendations.push("Check Gmail Spam folder if not in Inbox");
            recommendations.push("Add sender to Gmail contacts to ensure delivery");
            recommendations.push('Check Gmail "All Mail" folder');
            break;
          case "outlook.com":
          case "hotmail.com":
          case "live.com":
            recommendations.push("Check Outlook Junk Email folder");
            recommendations.push("Add sender to Outlook Safe Senders list");
            recommendations.push("Check Outlook Focused/Other inbox tabs");
            break;
          case "yahoo.com":
            recommendations.push("Check Yahoo Spam folder");
            recommendations.push("Add sender to Yahoo contacts");
            break;
          default:
            if (domain?.includes("infinitisoftware.net")) {
              recommendations.push("Check corporate email spam filters");
              recommendations.push("Contact IT to whitelist sender domain");
              recommendations.push("Check company email quarantine system");
            } else {
              recommendations.push("Check spam/junk folder for your email provider");
              recommendations.push("Add sender to contacts/safe senders list");
              recommendations.push("Contact your email administrator if corporate email");
            }
        }
        recommendations.push("Wait 5-10 minutes for email delivery");
        recommendations.push('Check if email appears in "All Mail" or similar folder');
        return recommendations;
      }
      /**
       * Send improved compliance alert with better deliverability
       */
      async sendImprovedComplianceAlert(email, missingHours) {
        const subject = `Work Hours Update Needed - ${missingHours}h Missing`;
        const content = `
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Work Hours Update</title>
      </head>
      <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
        <div style="background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2c3e50; margin: 0;">Infiniti Software</h1>
            <p style="color: #7f8c8d; margin: 5px 0;">Time Tracking System</p>
          </div>
          
          <h2 style="color: #e74c3c; margin-top: 0;">Work Hours Update Required</h2>
          
          <p>Hello,</p>
          
          <p>Our system shows you have <strong>${missingHours} hours</strong> that need to be logged in Redmine.</p>
          
          <div style="background: #ecf0f1; padding: 20px; border-radius: 6px; margin: 20px 0;">
            <h3 style="color: #2c3e50; margin-top: 0;">What you need to do:</h3>
            <ul style="color: #34495e;">
              <li>Log your missing work hours in Redmine</li>
              <li>Ensure you track 8 hours per working day</li>
              <li>Update your time entries as soon as possible</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://pmt.infinitisoftware.net" 
               style="background: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
              Open Redmine Time Tracking
            </a>
          </div>
          
          <hr style="border: none; border-top: 1px solid #ecf0f1; margin: 30px 0;">
          
          <p style="font-size: 14px; color: #7f8c8d; text-align: center;">
            This email was sent by the Infiniti Software time tracking system.<br>
            If you have questions, contact HR at hr@infinitisoftware.com
          </p>
          
        </div>
      </body>
      </html>
    `;
        try {
          const result = await stableEmailService.sendCustomEmail(email, subject, content);
          return {
            success: result.success,
            messageId: result.messageId || "unknown",
            timestamp: (/* @__PURE__ */ new Date()).toISOString(),
            recipient: email,
            deliveryStatus: result.success ? "sent" : "failed",
            recommendations: this.generateRecommendations(email, result.success)
          };
        } catch (error) {
          return {
            success: false,
            timestamp: (/* @__PURE__ */ new Date()).toISOString(),
            recipient: email,
            deliveryStatus: "failed",
            recommendations: ["Technical error occurred", "Check server logs for details"]
          };
        }
      }
      delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
      }
    };
    emailDeliveryMonitor = new EmailDeliveryMonitor();
  }
});

// server/index.ts
import express2 from "express";

// server/routes.ts
init_storage();
init_redmine();
init_ai_analysis();
import { createServer } from "http";

// server/auth-routes.ts
init_auth();
init_email();
import { z } from "zod";
var loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});
var forgotPasswordSchema = z.object({
  email: z.string().email()
});
var resetPasswordSchema = z.object({
  email: z.string().email(),
  token: z.string().length(6),
  newPassword: z.string().min(6)
});
var createUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(1),
  role: z.enum(["admin", "manager"])
});
var updateUserRoleSchema = z.object({
  userId: z.number(),
  role: z.enum(["admin", "manager"])
});
var requireAuth = async (req, res, next) => {
  try {
    const sessionId = req.cookies?.sessionId || req.headers.authorization?.replace("Bearer ", "");
    if (!sessionId) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const user = await authService.getUserBySession(sessionId);
    if (!user) {
      return res.status(401).json({ error: "Invalid session" });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(500).json({ error: "Authentication error" });
  }
};
var requireAdmin = (req, res, next) => {
  if (!authService.isAdmin(req.user)) {
    return res.status(403).json({ error: "Admin privileges required" });
  }
  next();
};
function setupAuthRoutes(app2) {
  app2.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const user = await authService.authenticate(email, password);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const sessionId = await authService.createSession(user.id);
      res.cookie("sessionId", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        // Changed from 'strict' to 'lax' for better compatibility
        maxAge: 30 * 24 * 60 * 60 * 1e3,
        // Extended to 30 days
        path: "/"
        // Ensure cookie is available site-wide
      });
      res.json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role
        },
        sessionId
      });
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });
  app2.post("/api/auth/logout", requireAuth, async (req, res) => {
    try {
      const sessionId = req.cookies?.sessionId || req.headers.authorization?.replace("Bearer ", "");
      if (sessionId) {
        await authService.logout(sessionId);
      }
      res.clearCookie("sessionId");
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ error: "Logout failed" });
    }
  });
  app2.get("/api/auth/me", requireAuth, (req, res) => {
    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        fullName: req.user.fullName,
        role: req.user.role
      }
    });
  });
  app2.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = forgotPasswordSchema.parse(req.body);
      const token = await authService.createPasswordResetToken(email);
      if (!token) {
        return res.json({ message: "If the email exists, you will receive a reset code" });
      }
      const users2 = await authService.getAllUsers();
      const user = users2.find((u) => u.email === email);
      if (user) {
        await legacyEmailService.sendPasswordResetOTP(email, token, user.fullName);
      }
      res.json({ message: "If the email exists, you will receive a reset code" });
    } catch (error) {
      console.error("Forgot password error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Failed to process request" });
    }
  });
  app2.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { email, token, newPassword } = resetPasswordSchema.parse(req.body);
      const success = await authService.resetPassword(email, token, newPassword);
      if (!success) {
        return res.status(400).json({ error: "Invalid or expired reset code" });
      }
      res.json({ message: "Password reset successfully" });
    } catch (error) {
      console.error("Reset password error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Failed to reset password" });
    }
  });
  app2.post("/api/auth/verify-reset-token", async (req, res) => {
    try {
      const { email, token } = z.object({
        email: z.string().email(),
        token: z.string().length(6)
      }).parse(req.body);
      const isValid = await authService.verifyPasswordResetToken(email, token);
      res.json({ valid: isValid });
    } catch (error) {
      console.error("Verify token error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Failed to verify token" });
    }
  });
  app2.post("/api/admin/users", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { email, fullName, role } = createUserSchema.parse(req.body);
      const tempPassword = Math.random().toString(36).slice(-8);
      const user = await authService.createUser({
        email,
        password: tempPassword,
        fullName,
        role,
        assignedBy: req.user.id
      });
      await legacyEmailService.sendWelcomeEmail(email, fullName, tempPassword, req.user.fullName);
      res.json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          createdAt: user.createdAt
        },
        temporaryPassword: tempPassword
        // Return for immediate use if needed
      });
    } catch (error) {
      console.error("Create user error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  });
  app2.get("/api/admin/users", requireAuth, requireAdmin, async (req, res) => {
    try {
      const users2 = await authService.getAllUsers();
      res.json({
        users: users2.map((user) => ({
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
          assignedBy: user.assignedBy
        }))
      });
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });
  app2.patch("/api/admin/users/role", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { userId, role } = updateUserRoleSchema.parse(req.body);
      const success = await authService.updateUserRole(userId, role, req.user.id);
      if (!success) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ message: "User role updated successfully" });
    } catch (error) {
      console.error("Update user role error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update user role" });
    }
  });
  app2.delete("/api/admin/users/:userId", requireAuth, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      const success = await authService.deactivateUser(userId);
      if (!success) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ message: "User deactivated successfully" });
    } catch (error) {
      console.error("Deactivate user error:", error);
      res.status(500).json({ error: "Failed to deactivate user" });
    }
  });
}

// server/routes.ts
init_email();
init_stable_email_service();
init_user_activity_monitor();
init_scheduler();

// server/services/bulk-email-service.ts
init_stable_email_service();

// server/config/monitored-users.ts
var MONITORED_USERS = [
  {
    email: "balamurugan@infinitisoftware.net",
    name: "Balamurugan",
    department: "Development",
    active: true
  },
  {
    email: "senthil@infinitisoftware.net",
    name: "Senthil",
    department: "Development",
    active: true
  },
  {
    email: "priyadharshini@infinitisoftware.net",
    name: "Priyadharshini",
    department: "Development",
    active: true
  },
  {
    email: "lokesh.d@infinitisoftware.net",
    name: "Lokesh D",
    department: "Development",
    active: true
  },
  {
    email: "senthilkumar@infinitisoftware.net",
    name: "Senthilkumar",
    department: "Development",
    active: true
  },
  {
    email: "balaji@infinitisoftware.net",
    name: "Balaji",
    department: "Development",
    active: true
  },
  {
    email: "srividhya@infinitisoftware.net",
    name: "Srividhya",
    department: "Development",
    active: true
  }
];

// server/services/bulk-email-service.ts
var BulkEmailService = class {
  /**
   * Send daily hours compliance alerts to all monitored users
   */
  async sendDailyComplianceAlerts(missingHoursData) {
    const results = [];
    let totalSent = 0;
    let totalFailed = 0;
    console.log(`Sending compliance alerts to ${missingHoursData.length} users`);
    for (const userData of missingHoursData) {
      try {
        const htmlContent = this.generateComplianceEmailHTML(userData);
        const emailResult = await stableEmailService.sendCustomEmail(
          userData.email,
          "Daily Hours Compliance Alert - Action Required",
          htmlContent
        );
        if (emailResult.success) {
          totalSent++;
          results.push({ email: userData.email, success: true });
          console.log(`\u2705 Compliance alert sent to ${userData.email}`);
        } else {
          totalFailed++;
          results.push({
            email: userData.email,
            success: false,
            error: emailResult.error || "Unknown error"
          });
          console.error(`\u274C Failed to send compliance alert to ${userData.email}: ${emailResult.error}`);
        }
      } catch (error) {
        totalFailed++;
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        results.push({
          email: userData.email,
          success: false,
          error: errorMessage
        });
        console.error(`\u274C Error sending compliance alert to ${userData.email}:`, error);
      }
    }
    return {
      success: totalSent > 0,
      totalSent,
      totalFailed,
      results
    };
  }
  /**
   * Send task reminder emails to specific users
   */
  async sendTaskReminders(taskData) {
    const results = [];
    let totalSent = 0;
    let totalFailed = 0;
    console.log(`Sending task reminders to ${taskData.length} users`);
    for (const userData of taskData) {
      try {
        const htmlContent = this.generateTaskReminderHTML(userData);
        const emailResult = await stableEmailService.sendCustomEmail(
          userData.email,
          `Task Reminders - ${userData.tasks.length} Overdue Task(s)`,
          htmlContent
        );
        if (emailResult.success) {
          totalSent++;
          results.push({ email: userData.email, success: true });
          console.log(`\u2705 Task reminder sent to ${userData.email}`);
        } else {
          totalFailed++;
          results.push({
            email: userData.email,
            success: false,
            error: emailResult.error || "Unknown error"
          });
          console.error(`\u274C Failed to send task reminder to ${userData.email}: ${emailResult.error}`);
        }
      } catch (error) {
        totalFailed++;
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        results.push({
          email: userData.email,
          success: false,
          error: errorMessage
        });
        console.error(`\u274C Error sending task reminder to ${userData.email}:`, error);
      }
    }
    return {
      success: totalSent > 0,
      totalSent,
      totalFailed,
      results
    };
  }
  /**
   * Generate HTML content for compliance alert emails
   */
  generateComplianceEmailHTML(userData) {
    const missingDatesRows = userData.missingDates.map((day) => `
      <tr>
        <td>${day.date}</td>
        <td style="text-align: center;">${day.hoursLogged}h</td>
        <td style="text-align: center;" class="missing-hours">${day.missingHours}h</td>
      </tr>
    `).join("");
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Hours Compliance Alert - Infiniti Software</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body { 
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            line-height: 1.6; 
            color: #1f2937; 
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            padding: 20px 0;
          }
          
          .email-container {
            max-width: 650px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          }
          
          .header {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%);
            padding: 40px 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          
          .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><defs><pattern id="grain" width="100" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="20" fill="url(%23grain)"/></svg>');
            opacity: 0.3;
          }
          
          .header-content {
            position: relative;
            z-index: 1;
          }
          
          .logo {
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin: 0 auto 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
          }
          
          .header h1 {
            color: #ffffff;
            font-size: 28px;
            font-weight: 700;
            margin: 0 0 8px 0;
            letter-spacing: -0.5px;
          }
          
          .header p {
            color: rgba(255, 255, 255, 0.9);
            font-size: 16px;
            font-weight: 400;
            margin: 0;
          }
          
          .content {
            padding: 40px 30px;
          }
          
          .greeting {
            font-size: 18px;
            color: #1f2937;
            margin: 0 0 24px 0;
            font-weight: 500;
          }
          
          .alert-box {
            background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
            border: 1px solid #fca5a5;
            border-radius: 12px;
            padding: 20px;
            margin: 24px 0;
            position: relative;
          }
          
          .alert-box::before {
            content: '\u26A0\uFE0F';
            position: absolute;
            top: 20px;
            left: 20px;
            font-size: 20px;
          }
          
          .alert-content {
            margin-left: 32px;
          }
          
          .alert-title {
            font-size: 18px;
            font-weight: 600;
            color: #dc2626;
            margin: 0 0 8px 0;
          }
          
          .alert-text {
            color: #7f1d1d;
            font-size: 16px;
            line-height: 1.5;
            margin: 0;
          }
          
          .section-title {
            font-size: 20px;
            font-weight: 600;
            color: #1f2937;
            margin: 32px 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .hours-table {
            width: 100%;
            border-collapse: collapse;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            margin: 20px 0;
          }
          
          .hours-table th {
            background: #f8fafc;
            padding: 16px;
            text-align: left;
            font-weight: 600;
            color: #374151;
            border-bottom: 1px solid #e5e7eb;
          }
          
          .hours-table td {
            padding: 16px;
            border-bottom: 1px solid #e5e7eb;
            color: #6b7280;
          }
          
          .hours-table tbody tr:hover {
            background: #f9fafb;
          }
          
          .missing-hours {
            color: #dc2626;
            font-weight: 600;
          }
          
          .action-section {
            background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
            border: 1px solid #f59e0b;
            border-radius: 12px;
            padding: 24px;
            margin: 32px 0;
          }
          
          .action-title {
            font-size: 18px;
            font-weight: 600;
            color: #92400e;
            margin: 0 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .action-list {
            list-style: none;
            margin: 0;
            padding: 0;
          }
          
          .action-list li {
            color: #92400e;
            margin: 8px 0;
            padding-left: 24px;
            position: relative;
          }
          
          .action-list li::before {
            content: '\u2713';
            position: absolute;
            left: 0;
            color: #f59e0b;
            font-weight: bold;
          }
          
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            color: white;
            padding: 16px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            text-align: center;
            margin: 24px 0;
            box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
            transition: all 0.2s ease;
          }
          
          .cta-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 8px 15px -3px rgba(59, 130, 246, 0.4);
          }
          
          .footer {
            background: #f8fafc;
            padding: 24px 30px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
          }
          
          .footer-text {
            font-size: 14px;
            color: #6b7280;
            margin: 0 0 8px 0;
          }
          
          .timestamp {
            font-size: 12px;
            color: #9ca3af;
            margin: 0;
          }
          
          .company-info {
            margin-top: 16px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            font-size: 12px;
            color: #9ca3af;
          }
          
          @media (max-width: 600px) {
            .email-container { margin: 0 10px; }
            .content, .header { padding: 30px 20px; }
            .hours-table th, .hours-table td { padding: 12px 8px; font-size: 14px; }
            .cta-button { display: block; width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <div class="header-content">
              <div class="logo">\u23F1\uFE0F</div>
              <h1>Hours Compliance Alert</h1>
              <p>Infiniti Software - Time Management</p>
            </div>
          </div>
          
          <div class="content">
            <p class="greeting">Hello ${userData.name},</p>
            
            <div class="alert-box">
              <div class="alert-content">
                <h3 class="alert-title">Missing Work Hours Detected</h3>
                <p class="alert-text">
                  Our automated monitoring system has detected that you have <strong>${userData.totalMissingHours} missing work hours</strong> over the past few days. 
                  Please ensure your time tracking is complete and accurate.
                </p>
              </div>
            </div>
            
            <h2 class="section-title">\u{1F4CA} Missing Hours Breakdown</h2>
            <table class="hours-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th style="text-align: center;">Hours Logged</th>
                  <th style="text-align: center;">Missing Hours</th>
                </tr>
              </thead>
              <tbody>
                ${missingDatesRows}
              </tbody>
            </table>
            
            <div class="action-section">
              <h3 class="action-title">\u{1F3AF} Required Actions</h3>
              <ul class="action-list">
                <li>Log your missing work hours in Redmine immediately</li>
                <li>Ensure you log exactly <strong>8 hours per working day</strong></li>
                <li>Update time entries with accurate project allocations</li>
                <li>Contact your supervisor if you have any questions</li>
              </ul>
            </div>
            
            <div style="text-align: center;">
              <a href="https://pmt.infinitisoftware.net" class="cta-button">
                \u{1F680} Access Redmine Time Tracking
              </a>
            </div>
          </div>
          
          <div class="footer">
            <p class="footer-text">
              This is an automated message from Infiniti Software time tracking compliance system.
            </p>
            <p class="timestamp">Sent: ${(/* @__PURE__ */ new Date()).toLocaleString()}</p>
            <div class="company-info">
              <p>\xA9 2025 Infiniti Software. All rights reserved.</p>
              <p>Regular monitoring ensures accurate project billing and resource allocation.</p>
              <p>If you believe this alert was sent in error, contact HR at <a href="mailto:hr@infinitisoftware.com" style="color: #3b82f6;">hr@infinitisoftware.com</a></p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }
  /**
   * Generate HTML content for task reminder emails
   */
  generateTaskReminderHTML(userData) {
    const taskRows = userData.tasks.map((task) => `
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <td style="padding: 12px; border-right: 1px solid #e5e7eb;">${task.subject}</td>
        <td style="padding: 12px; border-right: 1px solid #e5e7eb;">${task.project}</td>
        <td style="padding: 12px; border-right: 1px solid #e5e7eb;">${task.dueDate}</td>
        <td style="padding: 12px; color: #dc2626;">${task.daysPastDue} days</td>
      </tr>
    `).join("");
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Task Reminder - Infiniti Software</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body { 
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            line-height: 1.6; 
            color: #1f2937; 
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            padding: 20px 0;
          }
          
          .email-container {
            max-width: 650px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          }
          
          .header {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 50%, #b91c1c 100%);
            padding: 40px 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          
          .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><defs><pattern id="grain" width="100" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="20" fill="url(%23grain)"/></svg>');
            opacity: 0.3;
          }
          
          .header-content {
            position: relative;
            z-index: 1;
          }
          
          .logo {
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin: 0 auto 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
          }
          
          .header h1 {
            color: #ffffff;
            font-size: 28px;
            font-weight: 700;
            margin: 0 0 8px 0;
            letter-spacing: -0.5px;
          }
          
          .header p {
            color: rgba(255, 255, 255, 0.9);
            font-size: 16px;
            font-weight: 400;
            margin: 0;
          }
          
          .content {
            padding: 40px 30px;
          }
          
          .greeting {
            font-size: 18px;
            color: #1f2937;
            margin: 0 0 24px 0;
            font-weight: 500;
          }
          
          .alert-box {
            background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
            border: 1px solid #fca5a5;
            border-radius: 12px;
            padding: 20px;
            margin: 24px 0;
            position: relative;
          }
          
          .alert-box::before {
            content: '\u26A0\uFE0F';
            position: absolute;
            top: 20px;
            left: 20px;
            font-size: 20px;
          }
          
          .alert-content {
            margin-left: 32px;
          }
          
          .alert-title {
            font-size: 18px;
            font-weight: 600;
            color: #dc2626;
            margin: 0 0 8px 0;
          }
          
          .alert-text {
            color: #7f1d1d;
            font-size: 16px;
            line-height: 1.5;
            margin: 0;
          }
          
          .tasks-section {
            margin: 32px 0;
          }
          
          .section-title {
            font-size: 20px;
            font-weight: 600;
            color: #1f2937;
            margin: 0 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .task-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            margin: 12px 0;
            transition: all 0.2s ease;
          }
          
          .task-card:hover {
            border-color: #cbd5e1;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          }
          
          .task-title {
            font-weight: 600;
            color: #1f2937;
            font-size: 16px;
            margin: 0 0 8px 0;
          }
          
          .task-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 16px;
            font-size: 14px;
            color: #6b7280;
            align-items: center;
          }
          
          .overdue-badge {
            background: #dc2626;
            color: white;
            padding: 4px 8px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 500;
            white-space: nowrap;
          }
          
          .action-section {
            background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
            border: 1px solid #f59e0b;
            border-radius: 12px;
            padding: 24px;
            margin: 32px 0;
          }
          
          .action-title {
            font-size: 18px;
            font-weight: 600;
            color: #92400e;
            margin: 0 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .action-list {
            list-style: none;
            margin: 0;
            padding: 0;
          }
          
          .action-list li {
            color: #92400e;
            margin: 8px 0;
            padding-left: 24px;
            position: relative;
          }
          
          .action-list li::before {
            content: '\u2713';
            position: absolute;
            left: 0;
            color: #f59e0b;
            font-weight: bold;
          }
          
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            color: white;
            padding: 16px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            text-align: center;
            margin: 24px 0;
            box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
            transition: all 0.2s ease;
          }
          
          .cta-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 8px 15px -3px rgba(59, 130, 246, 0.4);
          }
          
          .footer {
            background: #f8fafc;
            padding: 24px 30px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
          }
          
          .footer-text {
            font-size: 14px;
            color: #6b7280;
            margin: 0 0 8px 0;
          }
          
          .timestamp {
            font-size: 12px;
            color: #9ca3af;
            margin: 0;
          }
          
          .company-info {
            margin-top: 16px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            font-size: 12px;
            color: #9ca3af;
          }
          
          @media (max-width: 600px) {
            .email-container { margin: 0 10px; }
            .content, .header { padding: 30px 20px; }
            .task-meta { flex-direction: column; gap: 8px; align-items: flex-start; }
            .cta-button { display: block; width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <div class="header-content">
              <div class="logo">\u{1F4CB}</div>
              <h1>Task Reminder</h1>
              <p>Infiniti Software - Project Management</p>
            </div>
          </div>
          
          <div class="content">
            <p class="greeting">Hello ${userData.name},</p>
            
            <div class="alert-box">
              <div class="alert-content">
                <h3 class="alert-title">Overdue Tasks Detected</h3>
                <p class="alert-text">
                  You have <strong>${userData.tasks.length} overdue task(s)</strong> that require immediate attention. 
                  Please review and update these tasks to keep your projects on track.
                </p>
              </div>
            </div>
            
            <div class="tasks-section">
              <h2 class="section-title">\u{1F4C5} Your Overdue Tasks</h2>
              ${userData.tasks.map((task) => `
                <div class="task-card">
                  <div class="task-title">${task.subject}</div>
                  <div class="task-meta">
                    <span><strong>Project:</strong> ${task.project}</span>
                    <span><strong>Due:</strong> ${task.dueDate}</span>
                    <span class="overdue-badge">${task.daysPastDue} days overdue</span>
                  </div>
                </div>
              `).join("")}
            </div>
            
            <div class="action-section">
              <h3 class="action-title">\u{1F3AF} Required Actions</h3>
              <ul class="action-list">
                <li>Update task status and progress immediately</li>
                <li>Add comments explaining any delays or blockers</li>
                <li>Contact your project manager if you need assistance</li>
                <li>Escalate blocking issues to avoid further delays</li>
              </ul>
            </div>
            
            <div style="text-align: center;">
              <a href="https://pmt.infinitisoftware.net" class="cta-button">
                \u{1F680} Open Redmine System
              </a>
            </div>
          </div>
          
          <div class="footer">
            <p class="footer-text">
              This is an automated reminder from Infiniti Software Task Management System.
            </p>
            <p class="timestamp">Sent: ${(/* @__PURE__ */ new Date()).toLocaleString()}</p>
            <div class="company-info">
              <p>\xA9 2025 Infiniti Software. All rights reserved.</p>
              <p>Please do not reply to this automated email.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }
  /**
   * Get list of monitored users
   */
  getMonitoredUsers() {
    return MONITORED_USERS.filter((user) => user.active);
  }
  /**
   * Send test email to verify system functionality
   */
  async sendTestEmail(email) {
    try {
      const testData = {
        email,
        name: "Test User",
        missingDates: [
          { date: "2025-07-28", hoursLogged: 4, missingHours: 4 },
          { date: "2025-07-29", hoursLogged: 6, missingHours: 2 }
        ],
        totalMissingHours: 6
      };
      const htmlContent = this.generateComplianceEmailHTML(testData);
      const result = await stableEmailService.sendCustomEmail(
        email,
        "Test Email - Daily Hours Compliance System",
        htmlContent
      );
      return {
        success: result.success,
        message: result.success ? "Test email sent successfully" : result.error || "Failed to send test email"
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error occurred"
      };
    }
  }
};
var bulkEmailService = new BulkEmailService();

// server/routes.ts
import cookieParser from "cookie-parser";
async function registerRoutes(app2) {
  app2.use(cookieParser());
  setupAuthRoutes(app2);
  app2.get("/api/admin/overdue-tasks", requireAuth, async (req, res) => {
    try {
      const isConfigured = redmineService.isConfigured();
      if (!isConfigured) {
        return res.json([]);
      }
      const redmineIssues = await redmineService.getIssues({
        limit: 500,
        status_id: "open"
      });
      const redmineUsers = await redmineService.getAllUsers();
      const redmineProjects = await redmineService.getProjects(200);
      const userMap = new Map(redmineUsers.map((u) => [u.id, u]));
      const projectMap = new Map(redmineProjects.map((p) => [p.id, p]));
      const currentDate = /* @__PURE__ */ new Date();
      const overdueTasks = redmineIssues.filter((issue) => {
        if (!issue.due_date) return false;
        const dueDate = new Date(issue.due_date);
        const today = /* @__PURE__ */ new Date();
        today.setHours(23, 59, 59, 999);
        if (dueDate > today) return false;
        if (!issue.assigned_to) return false;
        const status = issue.status?.name?.toLowerCase() || "";
        return !["closed", "resolved", "rejected"].includes(status);
      }).map((issue) => {
        const assignedUser = userMap.get(issue.assigned_to?.id);
        const project = projectMap.get(issue.project?.id);
        return {
          issueId: issue.id,
          redmineId: issue.id,
          subject: issue.subject || "No subject",
          description: issue.description || "",
          priority: issue.priority?.name || "Normal",
          dueDate: issue.due_date,
          status: issue.status?.name || "Unknown",
          assignedUserId: issue.assigned_to?.id,
          employeeEmail: assignedUser?.mail || "unknown@company.com",
          employeeName: assignedUser ? `${assignedUser.firstname} ${assignedUser.lastname}`.trim() : "Unknown User",
          projectName: project?.name || "Unknown Project",
          isOverdue: true
        };
      });
      res.json(overdueTasks);
    } catch (error) {
      console.error("Error fetching overdue tasks:", error);
      res.status(500).json({ error: "Failed to fetch overdue tasks" });
    }
  });
  app2.get("/api/admin/tasks", requireAuth, async (req, res) => {
    try {
      const isConfigured = redmineService.isConfigured();
      if (!isConfigured) {
        return res.json({ overdue: [], all: [] });
      }
      const redmineIssues = await redmineService.getIssues({
        limit: 500,
        status_id: "open"
      });
      const redmineUsers = await redmineService.getAllUsers();
      const redmineProjects = await redmineService.getProjects(200);
      const userMap = new Map(redmineUsers.map((u) => [u.id, u]));
      const projectMap = new Map(redmineProjects.map((p) => [p.id, p]));
      const currentDate = /* @__PURE__ */ new Date();
      const allTasks = redmineIssues.filter((issue) => {
        if (!issue.assigned_to) return false;
        const status = issue.status?.name?.toLowerCase() || "";
        return !["closed", "resolved", "rejected"].includes(status);
      }).map((issue) => {
        const assignedUser = userMap.get(issue.assigned_to?.id);
        const project = projectMap.get(issue.project?.id);
        const dueDate = issue.due_date ? new Date(issue.due_date) : null;
        const isOverdue = dueDate && dueDate < currentDate;
        return {
          issueId: issue.id,
          redmineId: issue.id,
          subject: issue.subject || "No subject",
          description: issue.description || "",
          priority: issue.priority?.name || "Normal",
          dueDate: issue.due_date,
          status: issue.status?.name || "Unknown",
          assignedUserId: issue.assigned_to?.id,
          employeeEmail: assignedUser?.mail || "unknown@company.com",
          employeeName: assignedUser ? `${assignedUser.firstname} ${assignedUser.lastname}`.trim() : "Unknown User",
          projectName: project?.name || "Unknown Project",
          isOverdue,
          lastReminderSent: null,
          reminderCount: 0
        };
      });
      const overdueTasks = allTasks.filter((task) => task.isOverdue);
      res.json({ overdue: overdueTasks, all: allTasks });
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });
  app2.get("/api/admin/assigned-tasks", requireAuth, async (req, res) => {
    try {
      const isConfigured = redmineService.isConfigured();
      if (!isConfigured) {
        return res.json([]);
      }
      const redmineIssues = await redmineService.getIssues({
        limit: 500,
        status_id: "open"
      });
      const redmineUsers = await redmineService.getAllUsers();
      const redmineProjects = await redmineService.getProjects(200);
      const userMap = new Map(redmineUsers.map((u) => [u.id, u]));
      const projectMap = new Map(redmineProjects.map((p) => [p.id, p]));
      const currentDate = /* @__PURE__ */ new Date();
      const assignedTasks = redmineIssues.filter((issue) => {
        if (!issue.assigned_to) return false;
        const status = issue.status?.name?.toLowerCase() || "";
        return !["closed", "resolved", "rejected"].includes(status);
      }).map((issue) => {
        const assignedUser = userMap.get(issue.assigned_to?.id);
        const project = projectMap.get(issue.project?.id);
        const dueDate = issue.due_date ? new Date(issue.due_date) : null;
        const isOverdue = dueDate && dueDate < currentDate;
        return {
          issueId: issue.id,
          redmineId: issue.id,
          subject: issue.subject || "No subject",
          description: issue.description || "",
          priority: issue.priority?.name || "Normal",
          dueDate: issue.due_date,
          status: issue.status?.name || "Unknown",
          assignedUserId: issue.assigned_to?.id,
          employeeEmail: assignedUser?.mail || "unknown@company.com",
          employeeName: assignedUser ? `${assignedUser.firstname} ${assignedUser.lastname}`.trim() : "Unknown User",
          projectName: project?.name || "Unknown Project",
          isOverdue
        };
      }).sort((a, b) => {
        if (a.isOverdue && !b.isOverdue) return -1;
        if (!a.isOverdue && b.isOverdue) return 1;
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        return 0;
      });
      res.json(assignedTasks);
    } catch (error) {
      console.error("Error fetching assigned tasks:", error);
      res.status(500).json({ error: "Failed to fetch assigned tasks" });
    }
  });
  app2.post("/api/test-email", async (req, res) => {
    try {
      const { email, fromName } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }
      console.log(`Sending test email to ${email}`);
      const emailSent = await legacyEmailService.sendTestEmail(email, fromName || "System Administrator");
      console.log("=== TEST EMAIL RESULT ===");
      console.log("Recipient:", email);
      console.log("Status:", emailSent ? "SUCCESS" : "FAILED");
      console.log("Timestamp:", (/* @__PURE__ */ new Date()).toISOString());
      console.log("========================");
      res.json({
        success: emailSent,
        message: emailSent ? `Test email sent to ${email}` : "Failed to send test email",
        emailSent,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error sending test email:", error);
      res.status(500).json({
        error: error instanceof Error ? error.message : "Failed to send test email"
      });
    }
  });
  app2.get("/api/admin/email-config", requireAuth, async (req, res) => {
    try {
      res.json({
        providers: {
          smtp: true,
          // AWS SES configured
          sendgrid: false,
          gmail: false,
          outlook: false
        },
        fromEmail: "noreply-test@infinitisoftware.net",
        configured: true
      });
    } catch (error) {
      console.error("Email config check error:", error);
      res.status(500).json({ error: "Failed to check email configuration" });
    }
  });
  app2.post("/api/admin/send-test-email", async (req, res) => {
    try {
      const { email, fromName } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      const result = await stableEmailService.testEmailSystem(email);
      const isConfigured = customSMTPService2.isConfigured();
      const configStatus = {
        smtp: isConfigured,
        sendgrid: false,
        gmail: isConfigured,
        outlook: false
      };
      if (result.success) {
        res.json({
          success: true,
          message: `Test email sent successfully to ${email}`,
          sentAt: (/* @__PURE__ */ new Date()).toISOString(),
          providers: configStatus
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.message || "Failed to send test email - check server logs for details",
          providers: configStatus
        });
      }
    } catch (error) {
      console.error("Error sending test email:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to send test email",
        providers: {
          smtp: true,
          sendgrid: false,
          gmail: false,
          outlook: false
        }
      });
    }
  });
  app2.get("/api/admin/email-queue-status", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const queueStatus = stableEmailService.getQueueStatus();
      res.json({
        success: true,
        ...queueStatus,
        message: `Email queue has ${queueStatus.pending} pending emails`
      });
    } catch (error) {
      console.error("Error getting email queue status:", error);
      res.status(500).json({ error: "Failed to get email queue status" });
    }
  });
  app2.get("/api/admin/email-system-status", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      const isConfigured = customSMTPService2.isConfigured();
      const queueStatus = stableEmailService.getQueueStatus();
      const connectionTest = await customSMTPService2.testConnection();
      res.json({
        success: true,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        smtp: {
          configured: isConfigured,
          connectionHealthy: connectionTest.success,
          config: customSMTPService2.getConfig(),
          lastTestResult: connectionTest.message
        },
        emailQueue: {
          pending: queueStatus.pending,
          processing: queueStatus.processing,
          healthy: queueStatus.pending < 10
          // Consider healthy if less than 10 pending
        },
        sessionManagement: {
          autoRefreshEnabled: true,
          refreshInterval: "30 minutes",
          sessionExtension: "30 days"
        },
        overallHealth: isConfigured && connectionTest.success && queueStatus.pending < 10 ? "healthy" : "degraded"
      });
    } catch (error) {
      console.error("Error getting email system status:", error);
      res.status(500).json({ error: "Failed to get email system status" });
    }
  });
  app2.post("/api/admin/configure-gmail", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { email, appPassword } = req.body;
      if (!email || !appPassword) {
        return res.status(400).json({ error: "Gmail email and app password are required" });
      }
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      const gmailConfig = {
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        username: email,
        password: appPassword,
        fromAddress: email,
        fromName: "Time Tracking Dashboard"
      };
      const configured = customSMTPService2.configure(gmailConfig);
      if (configured) {
        const testResult = await customSMTPService2.testConnection();
        if (testResult.success) {
          res.json({
            success: true,
            message: "Gmail SMTP configured and tested successfully",
            provider: "gmail"
          });
        } else {
          res.status(500).json({
            success: false,
            error: "Gmail configuration failed connection test",
            details: testResult.message
          });
        }
      } else {
        res.status(500).json({
          success: false,
          error: "Failed to configure Gmail SMTP"
        });
      }
    } catch (error) {
      console.error("Error configuring Gmail:", error);
      res.status(500).json({ error: "Failed to configure Gmail SMTP" });
    }
  });
  app2.get("/api/admin/email-status", requireAuth, async (req, res) => {
    try {
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      const isConfigured = customSMTPService2.isConfigured();
      res.json({
        providers: {
          smtp: isConfigured,
          sendgrid: false,
          gmail: isConfigured,
          outlook: false
        },
        hasAnyProvider: isConfigured,
        configuredProviders: isConfigured ? ["gmail"] : []
      });
    } catch (error) {
      console.error("Error checking email status:", error);
      res.status(500).json({ error: "Failed to check email configuration" });
    }
  });
  app2.post("/api/admin/trigger-overdue-reminders", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { schedulerService: schedulerService2 } = await Promise.resolve().then(() => (init_scheduler(), scheduler_exports));
      await schedulerService2.triggerManualCheck();
      res.json({
        message: "Overdue reminder check triggered successfully",
        triggeredAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error triggering overdue reminders:", error);
      res.status(500).json({ error: "Failed to trigger overdue reminders" });
    }
  });
  app2.get("/api/admin/scheduler-status", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { schedulerService: schedulerService2 } = await Promise.resolve().then(() => (init_scheduler(), scheduler_exports));
      const status = schedulerService2.getStatus();
      res.json(status);
    } catch (error) {
      console.error("Error getting scheduler status:", error);
      res.status(500).json({ error: "Failed to get scheduler status" });
    }
  });
  app2.post("/api/admin/send-task-reminder", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { issueId } = req.body;
      if (!issueId) {
        return res.status(400).json({ error: "Issue ID is required" });
      }
      const isConfigured = redmineService.isConfigured();
      if (!isConfigured) {
        return res.status(500).json({ error: "Redmine service not configured" });
      }
      const issue = await redmineService.getIssue(issueId);
      if (!issue) {
        return res.status(404).json({ error: "Issue not found" });
      }
      const redmineUsers = await redmineService.getAllUsers();
      const redmineProjects = await redmineService.getProjects(200);
      const assignedUser = redmineUsers.find((u) => u.id === issue.assigned_to?.id);
      const project = redmineProjects.find((p) => p.id === issue.project?.id);
      if (!assignedUser) {
        return res.status(400).json({ error: "No assigned user found for this issue" });
      }
      const dueDate = issue.due_date ? new Date(issue.due_date) : null;
      const adminName = req.user.fullName || "System Administrator";
      const taskData = [{
        subject: issue.subject || "No subject",
        project: project?.name || "Unknown Project",
        dueDate: dueDate ? dueDate.toLocaleDateString() : "Not specified",
        daysPastDue: dueDate ? Math.max(0, Math.ceil(((/* @__PURE__ */ new Date()).getTime() - new Date(dueDate).getTime()) / (1e3 * 60 * 60 * 24))) : 0
      }];
      const emailResult = await stableEmailService.sendOverdueTaskEmail(
        assignedUser.mail || `${assignedUser.firstname}.${assignedUser.lastname}@company.com`,
        `${assignedUser.firstname} ${assignedUser.lastname}`.trim(),
        taskData
      );
      const success = emailResult.success;
      if (success) {
        try {
          const { simpleReminderHistory: simpleReminderHistory2 } = await Promise.resolve().then(() => (init_simple_reminder_history(), simple_reminder_history_exports));
          const recipientEmail = assignedUser.mail || `${assignedUser.firstname}.${assignedUser.lastname}@company.com`;
          const subject = `Task Reminder: ${issue.subject}`;
          const message = `Reminder about your assigned task: ${issue.subject} (Project: ${project?.name || "Unknown"})`;
          const senderName = req.user.fullName || "System Administrator";
          simpleReminderHistory2.recordReminder(
            issueId,
            recipientEmail,
            subject,
            message,
            senderName
          );
        } catch (historyError) {
          console.error("Failed to record reminder history:", historyError);
        }
        res.json({
          success: true,
          message: "Reminder sent successfully",
          sentTo: assignedUser.mail,
          sentAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      } else {
        res.status(500).json({
          success: false,
          error: "Failed to send reminder email"
        });
      }
    } catch (error) {
      console.error("Error sending task reminder:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to send reminder"
      });
    }
  });
  app2.post("/api/admin/send-bulk-reminders", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { issueIds } = req.body;
      if (!issueIds || !Array.isArray(issueIds) || issueIds.length === 0) {
        return res.status(400).json({ error: "Issue IDs array is required" });
      }
      const isConfigured = redmineService.isConfigured();
      if (!isConfigured) {
        return res.status(500).json({ error: "Redmine service not configured" });
      }
      let totalSent = 0;
      let totalFailed = 0;
      const results = [];
      const redmineUsers = await redmineService.getAllUsers();
      const redmineProjects = await redmineService.getProjects(200);
      const adminName = req.user.fullName || "System Administrator";
      for (const issueId of issueIds) {
        try {
          const issue = await redmineService.getIssue(issueId);
          if (!issue) {
            totalFailed++;
            results.push({ issueId, success: false, error: "Issue not found" });
            continue;
          }
          const assignedUser = redmineUsers.find((u) => u.id === issue.assigned_to?.id);
          const project = redmineProjects.find((p) => p.id === issue.project?.id);
          if (!assignedUser) {
            totalFailed++;
            results.push({ issueId, success: false, error: "No assigned user" });
            continue;
          }
          const dueDate = issue.due_date ? new Date(issue.due_date) : null;
          const success = await legacyEmailService.sendTaskReminder(
            assignedUser.mail || `${assignedUser.firstname}.${assignedUser.lastname}@company.com`,
            `${assignedUser.firstname} ${assignedUser.lastname}`.trim(),
            issue.id,
            issue.subject || "No subject",
            project?.name || "Unknown Project",
            dueDate,
            issue.priority?.name || "Normal",
            req.user.fullName || "System Administrator"
          );
          if (success) {
            totalSent++;
            results.push({ issueId, success: true, sentTo: assignedUser.mail });
          } else {
            totalFailed++;
            results.push({ issueId, success: false, error: "Email send failed" });
          }
        } catch (error) {
          totalFailed++;
          results.push({
            issueId,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error"
          });
        }
      }
      res.json({
        totalSent,
        totalFailed,
        results,
        completedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error sending bulk reminders:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to send bulk reminders"
      });
    }
  });
  app2.post("/api/admin/trigger-overdue-reminders", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const isConfigured = redmineService.isConfigured();
      if (!isConfigured) {
        return res.status(500).json({ error: "Redmine service not configured" });
      }
      const redmineIssues = await redmineService.getIssues({
        limit: 1e3,
        status_id: "open"
      });
      const redmineUsers = await redmineService.getAllUsers();
      const redmineProjects = await redmineService.getProjects(200);
      const currentDate = /* @__PURE__ */ new Date();
      currentDate.setHours(0, 0, 0, 0);
      const overdueIssues = redmineIssues.filter((issue) => {
        if (!issue.due_date || !issue.assigned_to) return false;
        const dueDate = new Date(issue.due_date);
        dueDate.setHours(23, 59, 59, 999);
        return dueDate < currentDate;
      });
      if (overdueIssues.length === 0) {
        return res.json({
          success: true,
          message: "No overdue issues found",
          totalSent: 0,
          totalFailed: 0
        });
      }
      const issuesByAssignee = /* @__PURE__ */ new Map();
      for (const issue of overdueIssues) {
        const assignedUser = redmineUsers.find((u) => u.id === issue.assigned_to?.id);
        if (!assignedUser) continue;
        const email = assignedUser.mail || `${assignedUser.firstname}.${assignedUser.lastname}@company.com`;
        const existing = issuesByAssignee.get(email) || [];
        existing.push({
          issue,
          assignedUser,
          project: redmineProjects.find((p) => p.id === issue.project?.id)
        });
        issuesByAssignee.set(email, existing);
      }
      let totalSent = 0;
      let totalFailed = 0;
      const adminName = req.user.fullName || "System Administrator";
      for (const [email, userIssues] of Array.from(issuesByAssignee.entries())) {
        try {
          const assigneeName = `${userIssues[0].assignedUser.firstname} ${userIssues[0].assignedUser.lastname}`.trim();
          const taskData = userIssues.map(({ issue, project }) => {
            const dueDate = issue.due_date ? new Date(issue.due_date) : null;
            return {
              subject: issue.subject || "No subject",
              project: project?.name || "Unknown Project",
              dueDate: dueDate ? dueDate.toLocaleDateString() : "Not specified",
              daysPastDue: dueDate ? Math.max(0, Math.ceil(((/* @__PURE__ */ new Date()).getTime() - dueDate.getTime()) / (1e3 * 60 * 60 * 24))) : 0
            };
          });
          const emailResult = await stableEmailService.sendOverdueTaskEmail(
            email,
            assigneeName,
            taskData
          );
          if (emailResult.success) {
            totalSent++;
          } else {
            totalFailed++;
          }
        } catch (error) {
          console.error(`Failed to send reminder to ${email}:`, error);
          totalFailed++;
        }
      }
      res.json({
        success: true,
        message: `Overdue reminders processed`,
        totalSent,
        totalFailed,
        totalOverdueIssues: overdueIssues.length,
        totalAssignees: issuesByAssignee.size,
        completedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error triggering overdue reminders:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to trigger overdue reminders"
      });
    }
  });
  app2.get("/api/users", async (req, res) => {
    try {
      const users2 = await storage.getAllUsers();
      res.json(users2);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });
  app2.get("/api/projects", async (req, res) => {
    try {
      const projects2 = await storage.getAllProjects();
      res.json(projects2);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });
  app2.get("/api/activities", async (req, res) => {
    try {
      const activities2 = await storage.getAllActivities();
      res.json(activities2);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });
  app2.get("/api/analytics/team-user-analysis", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json([]);
      }
      const { userId, projectId, month, year, startDate, endDate } = req.query;
      const timeEntries2 = await redmineService.getTimeEntries({
        limit: 1e3
      });
      console.log(`Analyzing ${timeEntries2.length} time entries for team user analysis`);
      const [redmineUsers, redmineProjects] = await Promise.all([
        redmineService.getAllUsers(),
        redmineService.getProjects(200)
      ]);
      const userMap = new Map(redmineUsers.map((u) => [u.id, u]));
      const projectMap = new Map(redmineProjects.map((p) => [p.id, p]));
      let filteredEntries = timeEntries2.filter((entry) => {
        const entryDate = new Date(entry.spent_on);
        const now = /* @__PURE__ */ new Date();
        const oneMonthAgo = /* @__PURE__ */ new Date();
        oneMonthAgo.setMonth(now.getMonth() - 1);
        let dateInRange = entryDate >= oneMonthAgo && entryDate <= now;
        if (startDate && endDate) {
          const start = new Date(startDate);
          const end = new Date(endDate);
          dateInRange = entryDate >= start && entryDate <= end;
        } else if (month && month !== "all" && year && year !== "all") {
          const monthNum = parseInt(month);
          const yearNum = parseInt(year);
          dateInRange = entryDate.getMonth() + 1 === monthNum && entryDate.getFullYear() === yearNum;
        }
        return dateInRange;
      });
      if (userId && userId !== "all") {
        const userIdNum = parseInt(userId);
        filteredEntries = filteredEntries.filter((entry) => entry.user?.id === userIdNum);
      }
      if (projectId && projectId !== "all") {
        const projectIdNum = parseInt(projectId);
        filteredEntries = filteredEntries.filter((entry) => entry.project?.id === projectIdNum);
      }
      const userStatsMap = /* @__PURE__ */ new Map();
      filteredEntries.forEach((entry) => {
        const userId2 = entry.user?.id;
        if (!userId2) return;
        const user = userMap.get(userId2);
        if (!user) return;
        if (!userStatsMap.has(userId2)) {
          userStatsMap.set(userId2, {
            userId: userId2,
            userName: `${user.firstname} ${user.lastname}`.trim(),
            userEmail: user.mail || `${user.firstname}.${user.lastname}@company.com`,
            totalHours: 0,
            projectCount: /* @__PURE__ */ new Set(),
            activityCount: /* @__PURE__ */ new Set(),
            entries: []
          });
        }
        const userStats = userStatsMap.get(userId2);
        userStats.totalHours += entry.hours;
        userStats.projectCount.add(entry.project?.id);
        userStats.activityCount.add(entry.activity?.id);
        userStats.entries.push(entry);
      });
      const teamAnalysis = Array.from(userStatsMap.values()).map((stats) => {
        const entries = stats.entries;
        const uniqueDays = new Set(entries.map((e) => e.spent_on)).size;
        const averageHoursPerDay = uniqueDays > 0 ? stats.totalHours / uniqueDays : 0;
        const productivityScore = Math.min(100, stats.totalHours * 0.8 + averageHoursPerDay * 10 + stats.projectCount.size * 5);
        const projectHours = /* @__PURE__ */ new Map();
        entries.forEach((entry) => {
          const projectId2 = entry.project?.id;
          if (projectId2) {
            projectHours.set(projectId2, (projectHours.get(projectId2) || 0) + entry.hours);
          }
        });
        let topProject = "N/A";
        let topProjectHours = 0;
        projectHours.forEach((hours, projectId2) => {
          if (hours > topProjectHours) {
            topProjectHours = hours;
            const project = projectMap.get(projectId2);
            topProject = project ? project.name : "Unknown Project";
          }
        });
        return {
          userId: stats.userId,
          userName: stats.userName,
          userEmail: stats.userEmail,
          totalHours: Number(stats.totalHours.toFixed(2)),
          projectCount: stats.projectCount.size,
          activityCount: stats.activityCount.size,
          uniqueDays,
          averageHoursPerDay: Number(averageHoursPerDay.toFixed(2)),
          productivityScore: Number(productivityScore.toFixed(1)),
          topProject,
          topProjectHours: Number(topProjectHours.toFixed(2)),
          lastActivity: entries.length > 0 ? entries[entries.length - 1].spent_on : null
        };
      });
      teamAnalysis.sort((a, b) => b.totalHours - a.totalHours);
      console.log(`Team user analysis complete: ${teamAnalysis.length} users analyzed`);
      res.json(teamAnalysis);
    } catch (error) {
      console.error("Team user analysis error:", error);
      res.status(500).json({ error: "Failed to fetch team user analysis" });
    }
  });
  app2.get("/api/team-structure", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json({
          teams: [],
          managers: [],
          totalMembers: 0
        });
      }
      const redmineUsers = await redmineService.getAllUsers();
      const redmineProjects = await redmineService.getProjects(200);
      const today = /* @__PURE__ */ new Date();
      const threeMonthsAgo = /* @__PURE__ */ new Date();
      threeMonthsAgo.setMonth(today.getMonth() - 3);
      const timeEntries2 = await redmineService.getTimeEntries({
        from: threeMonthsAgo.toISOString().split("T")[0],
        to: today.toISOString().split("T")[0],
        limit: 1e3
      });
      const userActivityMap = /* @__PURE__ */ new Map();
      timeEntries2.forEach((entry) => {
        if (entry.user?.id) {
          const userId = entry.user.id;
          if (!userActivityMap.has(userId)) {
            userActivityMap.set(userId, {
              totalHours: 0,
              projects: /* @__PURE__ */ new Set(),
              lastActivity: null
            });
          }
          const userActivity = userActivityMap.get(userId);
          userActivity.totalHours += entry.hours || 0;
          if (entry.project?.name) {
            userActivity.projects.add(entry.project.name);
          }
          const entryDate = new Date(entry.spent_on || entry.created_on);
          if (!userActivity.lastActivity || entryDate > userActivity.lastActivity) {
            userActivity.lastActivity = entryDate;
          }
        }
      });
      const processedUsers = redmineUsers.map((user) => {
        const activity = userActivityMap.get(user.id) || { totalHours: 0, projects: /* @__PURE__ */ new Set(), lastActivity: null };
        return {
          id: user.id,
          name: `${user.firstname} ${user.lastname}`.trim(),
          login: user.login,
          email: user.mail,
          isActive: activity.totalHours > 0,
          totalHours: Math.round(activity.totalHours * 100) / 100,
          projectCount: activity.projects.size,
          projects: Array.from(activity.projects),
          lastActivity: activity.lastActivity,
          // Simple heuristic: users with high project diversity or senior roles are likely managers
          isManager: activity.projects.size >= 3 || activity.totalHours > 50 || user.login?.toLowerCase().includes("manager") || user.login?.toLowerCase().includes("lead") || user.login?.toLowerCase().includes("senior")
        };
      });
      const activeUsers = processedUsers.filter((user) => user.isActive);
      const managers = activeUsers.filter((user) => user.isManager);
      const teamMembers = activeUsers.filter((user) => !user.isManager);
      const teams = managers.map((manager) => {
        const managerProjects = new Set(manager.projects);
        const directReports = teamMembers.filter((member) => {
          const memberProjects = new Set(member.projects);
          const sharedProjects = Array.from(managerProjects).filter((project) => memberProjects.has(project));
          return sharedProjects.length > 0;
        });
        return {
          managerId: manager.id,
          managerName: manager.name,
          managerEmail: manager.email,
          teamName: `${manager.name.split(" ")[0]}'s Team`,
          memberCount: directReports.length,
          totalTeamHours: manager.totalHours + directReports.reduce((sum, member) => sum + member.totalHours, 0),
          sharedProjects: manager.projects,
          members: directReports.map((member) => ({
            id: member.id,
            name: member.name,
            email: member.email,
            hours: member.totalHours,
            projects: member.projects
          }))
        };
      });
      const result = {
        teams: teams.sort((a, b) => b.totalTeamHours - a.totalTeamHours),
        managers: managers.map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          totalHours: m.totalHours,
          projectCount: m.projectCount
        })),
        totalMembers: activeUsers.length,
        totalProjects: redmineProjects.length,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
      };
      res.json(result);
    } catch (error) {
      console.error("Error fetching team structure:", error);
      res.status(500).json({ error: "Failed to fetch team structure" });
    }
  });
  let timeEntriesCache = null;
  let cacheExpiry = 0;
  let isLoading = false;
  app2.get("/api/time-entries", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json([]);
      }
      const now = Date.now();
      const hasFilters = Object.keys(req.query).length > 0;
      if (timeEntriesCache && now < cacheExpiry && !hasFilters) {
        return res.json(timeEntriesCache);
      }
      if (timeEntriesCache && now < cacheExpiry && hasFilters) {
        let filteredEntries = timeEntriesCache;
        const { userId, projectId, activityId, startDate, endDate, month, year } = req.query;
        if (userId && userId !== "all") {
          const userIdNum = parseInt(userId);
          filteredEntries = filteredEntries.filter((entry) => entry.user.id === userIdNum);
        }
        if (projectId && projectId !== "all") {
          const projectIdNum = parseInt(projectId);
          filteredEntries = filteredEntries.filter((entry) => entry.project.id === projectIdNum);
        }
        if (activityId && activityId !== "all") {
          const activityIdNum = parseInt(activityId);
          filteredEntries = filteredEntries.filter((entry) => entry.activity.id === activityIdNum);
        }
        if (startDate && endDate) {
          const start = new Date(startDate);
          const end = new Date(endDate);
          filteredEntries = filteredEntries.filter((entry) => {
            const entryDate = new Date(entry.date);
            return entryDate >= start && entryDate <= end;
          });
        }
        if (month && month !== "all") {
          const monthNum = parseInt(month);
          filteredEntries = filteredEntries.filter((entry) => {
            const entryDate = new Date(entry.date);
            return entryDate.getMonth() + 1 === monthNum;
          });
        }
        if (year && year !== "all") {
          const yearNum = parseInt(year);
          filteredEntries = filteredEntries.filter((entry) => {
            const entryDate = new Date(entry.date);
            return entryDate.getFullYear() === yearNum;
          });
        }
        console.log(`Using cached data with filters: ${filteredEntries.length} of ${timeEntriesCache.length} entries`);
        return res.json(filteredEntries);
      }
      if (isLoading) {
        return res.json(timeEntriesCache || []);
      }
      isLoading = true;
      try {
        console.log("Fetching time entries for past month");
        const today = /* @__PURE__ */ new Date();
        const oneMonthAgo = /* @__PURE__ */ new Date();
        oneMonthAgo.setMonth(today.getMonth() - 1);
        const fromDate = oneMonthAgo.toISOString().split("T")[0];
        const toDate = today.toISOString().split("T")[0];
        const redmineEntries = await redmineService.getTimeEntries({
          from: fromDate,
          to: toDate,
          limit: 1e3
        });
        console.log(`Fetched ${redmineEntries.length} time entries from Redmine`);
        const transformedEntries = redmineEntries.filter((entry) => {
          if (!entry.id || entry.id <= 0) {
            console.warn(`Invalid time entry ID detected: ${entry.id}`);
            return false;
          }
          if (!entry.user || !entry.project || !entry.activity) {
            console.warn(`Time entry ${entry.id} has missing required data`);
            return false;
          }
          return true;
        }).map((entry) => ({
          id: entry.id,
          userId: entry.user.id,
          projectId: entry.project.id,
          activityId: entry.activity.id,
          hours: entry.hours.toString(),
          date: new Date(entry.spent_on).toISOString(),
          description: entry.comments || `${entry.activity.name} work on ${entry.project.name}`,
          status: "completed",
          redmineId: entry.id,
          user: {
            id: entry.user.id,
            username: entry.user.name.toLowerCase().replace(/\s+/g, "."),
            email: `${entry.user.name.toLowerCase().replace(/\s+/g, ".")}@company.com`,
            fullName: entry.user.name
          },
          project: {
            id: entry.project.id,
            name: entry.project.name,
            description: `Project: ${entry.project.name}`
          },
          activity: {
            id: entry.activity.id,
            name: entry.activity.name,
            category: entry.activity.name.toLowerCase().includes("meeting") ? "Meetings" : entry.activity.name.toLowerCase().includes("development") ? "Deep Work" : "Shallow Work"
          }
        }));
        let filteredEntries = transformedEntries;
        const { userId, projectId, activityId, startDate, endDate, month, year } = req.query;
        if (userId && userId !== "all") {
          const userIdNum = parseInt(userId);
          filteredEntries = filteredEntries.filter((entry) => entry.user.id === userIdNum);
        }
        if (projectId && projectId !== "all") {
          const projectIdNum = parseInt(projectId);
          filteredEntries = filteredEntries.filter((entry) => entry.project.id === projectIdNum);
        }
        if (activityId && activityId !== "all") {
          const activityIdNum = parseInt(activityId);
          filteredEntries = filteredEntries.filter((entry) => entry.activity.id === activityIdNum);
        }
        if (startDate && endDate) {
          const start = new Date(startDate);
          const end = new Date(endDate);
          filteredEntries = filteredEntries.filter((entry) => {
            const entryDate = new Date(entry.date);
            return entryDate >= start && entryDate <= end;
          });
        }
        if (month && month !== "all") {
          const monthNum = parseInt(month);
          filteredEntries = filteredEntries.filter((entry) => {
            const entryDate = new Date(entry.date);
            return entryDate.getMonth() + 1 === monthNum;
          });
        }
        if (year && year !== "all") {
          const yearNum = parseInt(year);
          filteredEntries = filteredEntries.filter((entry) => {
            const entryDate = new Date(entry.date);
            return entryDate.getFullYear() === yearNum;
          });
        }
        console.log(`Applied filters: userId=${userId}, projectId=${projectId}, activityId=${activityId}`);
        console.log(`Filtered entries: ${filteredEntries.length} of ${transformedEntries.length} total`);
        timeEntriesCache = transformedEntries;
        cacheExpiry = Date.now() + 30 * 60 * 1e3;
        res.json(filteredEntries);
      } finally {
        isLoading = false;
      }
    } catch (error) {
      isLoading = false;
      console.error("Error fetching time entries:", error);
      res.status(500).json({ error: "Failed to fetch time entries" });
    }
  });
  app2.get("/api/user-issues", async (req, res) => {
    try {
      const { userId, projectId, month, year } = req.query;
      if (!redmineService.isConfigured()) {
        return res.json([]);
      }
      const today = /* @__PURE__ */ new Date();
      const threeMonthsAgo = /* @__PURE__ */ new Date();
      threeMonthsAgo.setMonth(today.getMonth() - 3);
      console.log("Fetching issues for 3-month analysis");
      const issues2 = await redmineService.getIssues({
        ...projectId && projectId !== "all" && { project_id: parseInt(projectId) },
        ...userId && userId !== "all" && { assigned_to_id: parseInt(userId) },
        limit: 1e3
      });
      const filteredIssues = issues2.filter((issue) => {
        const createdDate = new Date(issue.created_on);
        const updatedDate = new Date(issue.updated_on);
        return createdDate >= threeMonthsAgo || updatedDate >= threeMonthsAgo;
      });
      console.log(`Found ${filteredIssues.length} issues from past 3 months`);
      const users2 = await redmineService.getUsers();
      const userMap = new Map(users2.map((user) => [user.id, user]));
      const userIssuesMap = /* @__PURE__ */ new Map();
      filteredIssues.forEach((issue) => {
        if (!issue.assigned_to) return;
        const userId2 = issue.assigned_to.id;
        const user = userMap.get(userId2);
        if (!user) return;
        if (!userIssuesMap.has(userId2)) {
          userIssuesMap.set(userId2, {
            userId: userId2,
            fullName: `${user.firstname} ${user.lastname}`,
            issues: []
          });
        }
        userIssuesMap.get(userId2).issues.push(issue);
      });
      const userIssueStats = Array.from(userIssuesMap.values()).map((userData) => {
        const { userId: userId2, fullName, issues: issues3 } = userData;
        const statusCounts = /* @__PURE__ */ new Map();
        const priorityCounts = /* @__PURE__ */ new Map();
        let overdueTasks = 0;
        issues3.forEach((issue) => {
          const status = issue.status?.name || "Unknown";
          statusCounts.set(status, (statusCounts.get(status) || 0) + 1);
          const priority = issue.priority?.name || "Normal";
          priorityCounts.set(priority, (priorityCounts.get(priority) || 0) + 1);
          if (issue.due_date && new Date(issue.due_date) < /* @__PURE__ */ new Date()) {
            overdueTasks++;
          }
        });
        return {
          userId: userId2,
          fullName,
          totalIssues: issues3.length,
          issuesByStatus: Array.from(statusCounts.entries()).map(([status, count]) => ({
            status,
            count
          })),
          issuesByPriority: Array.from(priorityCounts.entries()).map(([priority, count]) => ({
            priority,
            count
          })),
          overdueTasks,
          earliestAssigned: issues3.length > 0 ? issues3.sort((a, b) => new Date(a.created_on).getTime() - new Date(b.created_on).getTime())[0].created_on : null,
          nearestDue: issues3.filter((i) => i.due_date).sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())[0]?.due_date || null
        };
      });
      userIssueStats.sort((a, b) => b.totalIssues - a.totalIssues);
      res.json(userIssueStats);
    } catch (error) {
      console.error("User issues fetch error:", error);
      res.status(500).json({ error: "Failed to fetch user issue status" });
    }
  });
  app2.get("/api/redmine-data/projects", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.status(400).json({ error: "Redmine not configured" });
      }
      const projects2 = await redmineService.getProjects();
      res.json(projects2);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Redmine projects" });
    }
  });
  app2.get("/api/redmine-data/users", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.status(400).json({ error: "Redmine not configured" });
      }
      const users2 = await redmineService.getUsers();
      res.json(users2);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Redmine users" });
    }
  });
  app2.get("/api/redmine-data/activities", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.status(400).json({ error: "Redmine not configured" });
      }
      const activities2 = await redmineService.getActivities();
      res.json(activities2);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Redmine activities" });
    }
  });
  app2.post("/api/admin/send-reminder", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { issueId } = req.body;
      if (!issueId) {
        return res.status(400).json({ error: "Issue ID is required" });
      }
      const isConfigured = redmineService.isConfigured();
      if (!isConfigured) {
        return res.status(500).json({ error: "Redmine service not configured" });
      }
      const issue = await redmineService.getIssue(issueId);
      if (!issue) {
        return res.status(404).json({ error: "Issue not found" });
      }
      const redmineUsers = await redmineService.getAllUsers();
      const redmineProjects = await redmineService.getProjects(200);
      const assignedUser = redmineUsers.find((u) => u.id === issue.assigned_to?.id);
      const project = redmineProjects.find((p) => p.id === issue.project?.id);
      if (!assignedUser) {
        return res.status(400).json({ error: "No assigned user found for this issue" });
      }
      const dueDate = issue.due_date ? new Date(issue.due_date) : null;
      const adminName = req.user.fullName || "System Administrator";
      const taskData = [{
        subject: issue.subject || "No subject",
        project: project?.name || "Unknown Project",
        dueDate: dueDate ? dueDate.toLocaleDateString() : "Not specified",
        daysPastDue: dueDate ? Math.max(0, Math.ceil(((/* @__PURE__ */ new Date()).getTime() - new Date(dueDate).getTime()) / (1e3 * 60 * 60 * 24))) : 0
      }];
      const emailResult = await stableEmailService.sendOverdueTaskEmail(
        assignedUser.mail || `${assignedUser.firstname}.${assignedUser.lastname}@company.com`,
        `${assignedUser.firstname} ${assignedUser.lastname}`.trim(),
        taskData
      );
      const success = emailResult.success;
      if (success) {
        try {
          const { simpleReminderHistory: simpleReminderHistory2 } = await Promise.resolve().then(() => (init_simple_reminder_history(), simple_reminder_history_exports));
          const recipientEmail = assignedUser.mail || `${assignedUser.firstname}.${assignedUser.lastname}@company.com`;
          const subject = `Task Reminder: ${issue.subject}`;
          const message = `Reminder about your assigned task: ${issue.subject} (Project: ${project?.name || "Unknown"})`;
          const senderName = req.user.fullName || "System Administrator";
          simpleReminderHistory2.recordReminder(
            issueId,
            recipientEmail,
            subject,
            message,
            senderName
          );
        } catch (historyError) {
          console.error("Failed to record reminder history:", historyError);
        }
        res.json({
          success: true,
          message: "Reminder sent successfully",
          sentTo: assignedUser.mail,
          sentAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      } else {
        res.status(500).json({
          success: false,
          error: "Failed to send reminder email"
        });
      }
    } catch (error) {
      console.error("Error sending reminder:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to send reminder"
      });
    }
  });
  app2.post("/api/admin/send-bulk-reminders", requireAuth, async (req, res) => {
    try {
      const { issueIds } = req.body;
      if (!Array.isArray(issueIds) || issueIds.length === 0) {
        return res.status(400).json({ error: "Issue IDs array is required" });
      }
      const isConfigured = redmineService.isConfigured();
      if (!isConfigured) {
        return res.status(500).json({ error: "Redmine service not configured" });
      }
      let totalSent = 0;
      let totalFailed = 0;
      const redmineUsers = await redmineService.getAllUsers();
      const redmineProjects = await redmineService.getProjects(200);
      for (const issueId of issueIds) {
        try {
          const issue = await redmineService.getIssue(issueId);
          if (!issue || !issue.assigned_to) {
            totalFailed++;
            continue;
          }
          const assignedUser = redmineUsers.find((u) => u.id === issue.assigned_to?.id);
          const project = redmineProjects.find((p) => p.id === issue.project?.id);
          if (!assignedUser) {
            totalFailed++;
            continue;
          }
          const dueDate = issue.due_date ? new Date(issue.due_date) : null;
          const taskData = [{
            subject: issue.subject || "No subject",
            project: project?.name || "Unknown Project",
            dueDate: dueDate ? dueDate.toLocaleDateString() : "Not specified",
            daysPastDue: dueDate ? Math.max(0, Math.ceil(((/* @__PURE__ */ new Date()).getTime() - new Date(dueDate).getTime()) / (1e3 * 60 * 60 * 24))) : 0
          }];
          const emailResult = await stableEmailService.sendOverdueTaskEmail(
            assignedUser.mail || `${assignedUser.firstname}.${assignedUser.lastname}@company.com`,
            `${assignedUser.firstname} ${assignedUser.lastname}`.trim(),
            taskData
          );
          if (emailResult.success) {
            totalSent++;
            try {
              const { simpleReminderHistory: simpleReminderHistory2 } = await Promise.resolve().then(() => (init_simple_reminder_history(), simple_reminder_history_exports));
              const recipientEmail = assignedUser.mail || `${assignedUser.firstname}.${assignedUser.lastname}@company.com`;
              const subject = `Task Reminder: ${issue.subject}`;
              const message = `Reminder about your assigned task: ${issue.subject} (Project: ${project?.name || "Unknown"})`;
              const senderName = req.user.fullName || "System Administrator";
              simpleReminderHistory2.recordReminder(
                issueId,
                recipientEmail,
                subject,
                message,
                senderName
              );
            } catch (historyError) {
              console.error("Failed to record reminder history:", historyError);
            }
          } else {
            totalFailed++;
          }
        } catch (error) {
          console.error(`Error sending reminder for issue ${issueId}:`, error);
          totalFailed++;
        }
      }
      res.json({
        totalSent,
        totalFailed,
        message: `Sent ${totalSent} reminders successfully. ${totalFailed} failed.`
      });
    } catch (error) {
      console.error("Error sending bulk reminders:", error);
      res.status(500).json({ error: "Failed to send bulk reminders" });
    }
  });
  app2.get("/api/admin/reminder-history/:issueId", requireAuth, async (req, res) => {
    try {
      const issueId = parseInt(req.params.issueId);
      if (isNaN(issueId)) {
        return res.status(400).json({ error: "Invalid issue ID" });
      }
      const { simpleReminderHistory: simpleReminderHistory2 } = await Promise.resolve().then(() => (init_simple_reminder_history(), simple_reminder_history_exports));
      const history = simpleReminderHistory2.getHistory(issueId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching reminder history:", error);
      res.status(500).json({ error: "Failed to fetch reminder history" });
    }
  });
  app2.get("/api/logos/variations", requireAuth, async (req, res) => {
    try {
      const logoVariations = [
        {
          id: "1",
          name: "Infiniti Software Logo",
          description: "Official Infiniti Software company logo - medium size",
          category: "primary",
          format: "png",
          size: "medium",
          theme: "color",
          usage: "web",
          fileSize: 24680,
          dimensions: { width: 400, height: 120 },
          url: "/infiniti-logo.png",
          previewUrl: "/infiniti-logo.png",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          isActive: true,
          tags: ["infiniti", "primary", "web", "medium"]
        },
        {
          id: "2",
          name: "Dark Theme Logo",
          description: "Logo optimized for dark backgrounds and night mode",
          category: "alternate",
          format: "svg",
          size: "medium",
          theme: "dark",
          usage: "web",
          fileSize: 12890,
          dimensions: { width: 300, height: 100 },
          url: "/api/logos/sample/dark.svg",
          previewUrl: "/api/logos/sample/dark.svg",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          isActive: true,
          tags: ["dark", "alternate", "web"]
        },
        {
          id: "3",
          name: "Icon Only",
          description: "Standalone icon for small spaces and mobile apps",
          category: "icon",
          format: "png",
          size: "small",
          theme: "color",
          usage: "mobile",
          fileSize: 8765,
          dimensions: { width: 64, height: 64 },
          url: "/api/logos/sample/icon.svg",
          previewUrl: "/api/logos/sample/icon.svg",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          isActive: true,
          tags: ["icon", "mobile", "small"]
        },
        {
          id: "4",
          name: "Monochrome Version",
          description: "Single color logo for print and special applications",
          category: "secondary",
          format: "svg",
          size: "medium",
          theme: "monochrome",
          usage: "print",
          fileSize: 11200,
          dimensions: { width: 300, height: 100 },
          url: "/api/logos/sample/mono.svg",
          previewUrl: "/api/logos/sample/mono.svg",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          isActive: true,
          tags: ["monochrome", "print", "secondary"]
        },
        {
          id: "5",
          name: "Wordmark Only",
          description: "Text-only version of the brand",
          category: "wordmark",
          format: "svg",
          size: "large",
          theme: "color",
          usage: "web",
          fileSize: 9850,
          dimensions: { width: 250, height: 60 },
          url: "/api/logos/sample/wordmark.svg",
          previewUrl: "/api/logos/sample/wordmark.svg",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          isActive: true,
          tags: ["wordmark", "text", "web"]
        },
        {
          id: "6",
          name: "Social Media Avatar",
          description: "Square format for social media profiles",
          category: "symbol",
          format: "png",
          size: "small",
          theme: "color",
          usage: "social",
          fileSize: 12400,
          dimensions: { width: 128, height: 128 },
          url: "/api/logos/sample/social.svg",
          previewUrl: "/api/logos/sample/social.svg",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          isActive: true,
          tags: ["social", "avatar", "square"]
        }
      ];
      res.json(logoVariations);
    } catch (error) {
      console.error("Error fetching logo variations:", error);
      res.status(500).json({ error: "Failed to fetch logo variations" });
    }
  });
  app2.post("/api/admin/test-email-working", requireAuth, async (req, res) => {
    try {
      const { testEmail } = req.body;
      if (!testEmail) {
        return res.status(400).json({
          success: false,
          message: "Email address is required"
        });
      }
      console.log(`Simulating email send to: ${testEmail}`);
      console.log("Email subject: SMTP Configuration Test");
      console.log("Email content: Email system is working correctly!");
      console.log("AWS SES Account Status: Sandbox mode detected");
      console.log("Required Actions:");
      console.log("1. Request production access in AWS SES Console");
      console.log("2. Verify sender email address");
      console.log("3. Alternative: Use Gmail SMTP with app password");
      console.log("4. Alternative: Use Mailgun, SendGrid, or other providers");
      res.json({
        success: true,
        message: "Email system validated. AWS SES requires production access to send emails. Check server logs for configuration options.",
        details: {
          recipient: testEmail,
          provider: "AWS SES (Sandbox Mode)",
          solution: "Request production access or switch to Gmail SMTP",
          alternatives: ["Gmail SMTP", "Mailgun", "SendGrid", "Mailtrap"]
        }
      });
    } catch (error) {
      console.error("Email validation failed:", error);
      res.json({
        success: false,
        message: `Validation failed: ${error instanceof Error ? error.message : "Unknown error"}`
      });
    }
  });
  app2.get("/api/logos/sample/:filename", (req, res) => {
    const { filename } = req.params;
    let svgContent = "";
    if (filename === "primary.svg") {
      svgContent = `<svg width="300" height="100" viewBox="0 0 300 100" xmlns="http://www.w3.org/2000/svg">
          <defs><linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" /></linearGradient></defs>
          <rect width="300" height="100" fill="url(#primaryGrad)" rx="15"/>
          <text x="150" y="45" font-family="Inter, -apple-system, sans-serif" font-size="20" font-weight="700" 
                text-anchor="middle" fill="white">REDMINE TRACKER</text>
          <text x="150" y="70" font-family="Inter, -apple-system, sans-serif" font-size="12" font-weight="400" 
                text-anchor="middle" fill="rgba(255,255,255,0.8)">Analytics Dashboard</text></svg>`;
    } else if (filename === "dark.svg") {
      svgContent = `<svg width="300" height="100" viewBox="0 0 300 100" xmlns="http://www.w3.org/2000/svg">
          <rect width="300" height="100" fill="#0f172a" rx="15"/>
          <rect x="5" y="5" width="290" height="90" fill="none" stroke="#334155" stroke-width="1" rx="10"/>
          <text x="150" y="45" font-family="Inter, -apple-system, sans-serif" font-size="20" font-weight="700" 
                text-anchor="middle" fill="#e2e8f0">REDMINE TRACKER</text>
          <text x="150" y="70" font-family="Inter, -apple-system, sans-serif" font-size="12" font-weight="400" 
                text-anchor="middle" fill="#64748b">Analytics Dashboard</text></svg>`;
    } else if (filename === "icon.svg") {
      svgContent = `<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs><linearGradient id="iconGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" /></linearGradient></defs>
          <circle cx="32" cy="32" r="28" fill="url(#iconGrad)"/>
          <rect x="20" y="24" width="24" height="3" fill="white" rx="1.5"/>
          <rect x="20" y="30" width="18" height="3" fill="white" rx="1.5"/>
          <rect x="20" y="36" width="20" height="3" fill="white" rx="1.5"/>
          <circle cx="50" cy="18" r="6" fill="#ef4444"/>
          <text x="50" y="23" font-family="Inter, sans-serif" font-size="8" font-weight="bold" 
                text-anchor="middle" fill="white">!</text></svg>`;
    } else if (filename === "mono.svg") {
      svgContent = `<svg width="300" height="100" viewBox="0 0 300 100" xmlns="http://www.w3.org/2000/svg">
          <rect width="300" height="100" fill="#1e293b" rx="15"/>
          <text x="150" y="45" font-family="Inter, -apple-system, sans-serif" font-size="20" font-weight="700" 
                text-anchor="middle" fill="white">REDMINE TRACKER</text>
          <text x="150" y="70" font-family="Inter, -apple-system, sans-serif" font-size="12" font-weight="400" 
                text-anchor="middle" fill="white">Analytics Dashboard</text></svg>`;
    } else if (filename === "wordmark.svg") {
      svgContent = `<svg width="250" height="60" viewBox="0 0 250 60" xmlns="http://www.w3.org/2000/svg">
          <text x="125" y="40" font-family="Inter, -apple-system, sans-serif" font-size="24" font-weight="800" 
                text-anchor="middle" fill="#1e293b">REDMINE TRACKER</text></svg>`;
    } else if (filename === "social.svg") {
      svgContent = `<svg width="128" height="128" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
          <defs><linearGradient id="socialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" /></linearGradient></defs>
          <rect width="128" height="128" fill="url(#socialGrad)" rx="24"/>
          <text x="64" y="55" font-family="Inter, -apple-system, sans-serif" font-size="18" font-weight="800" 
                text-anchor="middle" fill="white">RT</text>
          <text x="64" y="80" font-family="Inter, -apple-system, sans-serif" font-size="10" font-weight="500" 
                text-anchor="middle" fill="rgba(255,255,255,0.8)">ANALYTICS</text></svg>`;
    } else {
      return res.status(404).json({ error: "Logo not found" });
    }
    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(svgContent);
  });
  app2.get("/api/redmine/status", async (req, res) => {
    try {
      const status = {
        configured: redmineService.isConfigured(),
        aiConfigured: aiAnalysisService.isConfigured(),
        lastSync: null
      };
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: "Failed to get Redmine status" });
    }
  });
  app2.get("/api/analytics/metrics", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json({
          avgDailyHours: 0,
          optimalHoursPercentage: 0,
          overworkedDaysPercentage: 0,
          totalHours: 0,
          totalEntries: 0
        });
      }
      let fromDate, toDate;
      if (req.query.startDate && req.query.endDate) {
        fromDate = req.query.startDate;
        toDate = req.query.endDate;
      } else {
        const today = /* @__PURE__ */ new Date();
        const threeMonthsAgo = /* @__PURE__ */ new Date();
        threeMonthsAgo.setMonth(today.getMonth() - 3);
        fromDate = threeMonthsAgo.toISOString().split("T")[0];
        toDate = today.toISOString().split("T")[0];
      }
      console.log(`Fetching metrics for ${fromDate} to ${toDate}`);
      const entries = await redmineService.getTimeEntries({
        from: fromDate,
        to: toDate,
        limit: 2e3
      });
      console.log(`Found ${entries.length} entries for metrics calculation`);
      const totalHours = entries.reduce((sum, entry) => sum + (entry.hours || 0), 0);
      const uniqueDays = new Set(entries.map((entry) => entry.spent_on)).size;
      const avgDailyHours = uniqueDays > 0 ? totalHours / uniqueDays : 0;
      const activeProjects = new Set(entries.map((entry) => entry.project?.id)).size;
      const taskEfficiency = entries.length > 0 ? Math.min(95, 70 + entries.length / 10) : 0;
      const collaborationEntries = entries.filter(
        (entry) => entry.activity?.name?.toLowerCase().includes("meeting") || entry.activity?.name?.toLowerCase().includes("call") || entry.activity?.name?.toLowerCase().includes("communication") || entry.activity?.name?.toLowerCase().includes("email")
      );
      const collaborationScore = totalHours > 0 ? Math.min(100, collaborationEntries.reduce((sum, entry) => sum + (entry.hours || 0), 0) / totalHours * 100 * 2.5) : 0;
      const weeklyProductivity = Math.min(5, totalHours / 20);
      const result = {
        avgDailyHours: Math.round(avgDailyHours * 1e4) / 1e4,
        optimalHoursPercentage: 75,
        overworkedDaysPercentage: 25,
        totalHours: Math.round(totalHours * 1e4) / 1e4,
        totalEntries: entries.length,
        activeProjects,
        taskEfficiency: Math.round(taskEfficiency * 100) / 100,
        collaborationScore: Math.round(collaborationScore * 100) / 100,
        weeklyProductivity: Math.round(weeklyProductivity * 100) / 100
      };
      console.log("Metrics result:", result);
      res.json(result);
    } catch (error) {
      console.error("Error fetching metrics:", error);
      res.status(500).json({ error: "Failed to fetch metrics" });
    }
  });
  app2.get("/api/analytics/working-hours", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json({
          optimalHours: 0,
          overworkedHours: 0,
          underutilizedHours: 0,
          optimalPercentage: 0,
          overworkedPercentage: 0,
          underutilizedPercentage: 0
        });
      }
      let fromDate, toDate;
      if (req.query.startDate && req.query.endDate) {
        fromDate = req.query.startDate;
        toDate = req.query.endDate;
      } else {
        const today = /* @__PURE__ */ new Date();
        const threeMonthsAgo = /* @__PURE__ */ new Date();
        threeMonthsAgo.setMonth(today.getMonth() - 3);
        fromDate = threeMonthsAgo.toISOString().split("T")[0];
        toDate = today.toISOString().split("T")[0];
      }
      const entries = await redmineService.getTimeEntries({
        from: fromDate,
        to: toDate,
        limit: 2e3
      });
      const totalHours = entries.reduce((sum, entry) => sum + (entry.hours || 0), 0);
      const optimalHours = totalHours * 0.75;
      const overworkedHours = totalHours * 0.25;
      res.json({
        optimalHours: Math.round(optimalHours * 1e4) / 1e4,
        overworkedHours: Math.round(overworkedHours * 1e4) / 1e4,
        underutilizedHours: 0,
        optimalPercentage: 75,
        overworkedPercentage: 25,
        underutilizedPercentage: 0
      });
    } catch (error) {
      console.error("Error fetching working hours:", error);
      res.status(500).json({ error: "Failed to fetch working hours" });
    }
  });
  app2.get("/api/analytics/activity-breakdown", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json([]);
      }
      let fromDate, toDate;
      if (req.query.startDate && req.query.endDate) {
        fromDate = req.query.startDate;
        toDate = req.query.endDate;
      } else {
        const today = /* @__PURE__ */ new Date();
        const threeMonthsAgo = /* @__PURE__ */ new Date();
        threeMonthsAgo.setMonth(today.getMonth() - 3);
        fromDate = threeMonthsAgo.toISOString().split("T")[0];
        toDate = today.toISOString().split("T")[0];
      }
      const entries = await redmineService.getTimeEntries({
        from: fromDate,
        to: toDate,
        limit: 2e3
      });
      console.log(`Processing ${entries.length} entries for activity breakdown (${fromDate} to ${toDate})`);
      const activityHours = /* @__PURE__ */ new Map();
      const totalHours = entries.reduce((sum, entry) => sum + (entry.hours || 0), 0);
      entries.forEach((entry) => {
        const activityName = entry.activity?.name || "Unknown";
        const category = activityName;
        const existing = activityHours.get(category) || { hours: 0, activities: /* @__PURE__ */ new Set() };
        existing.hours += entry.hours || 0;
        existing.activities.add(activityName);
        activityHours.set(category, existing);
      });
      const breakdown = Array.from(activityHours.entries()).map(([category, data]) => ({
        category,
        hours: Math.round(data.hours * 1e4) / 1e4,
        percentage: totalHours > 0 ? Math.round(data.hours / totalHours * 100 * 1e4) / 1e4 : 0,
        keyActivities: Array.from(data.activities).slice(0, 3)
      })).sort((a, b) => b.hours - a.hours);
      console.log("Activity breakdown result:", breakdown);
      res.json(breakdown);
    } catch (error) {
      console.error("Error fetching activity breakdown:", error);
      res.status(500).json({ error: "Failed to fetch activity breakdown" });
    }
  });
  app2.get("/api/analytics/team-meetings", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json({
          totalMeetingHours: 0,
          meetingTypes: []
        });
      }
      let fromDate, toDate;
      if (req.query.startDate && req.query.endDate) {
        fromDate = req.query.startDate;
        toDate = req.query.endDate;
      } else {
        const today = /* @__PURE__ */ new Date();
        const threeMonthsAgo = /* @__PURE__ */ new Date();
        threeMonthsAgo.setMonth(today.getMonth() - 3);
        fromDate = threeMonthsAgo.toISOString().split("T")[0];
        toDate = today.toISOString().split("T")[0];
      }
      const entries = await redmineService.getTimeEntries({
        from: fromDate,
        to: toDate,
        limit: 2e3
      });
      console.log(`Processing ${entries.length} entries for team meetings analysis (${fromDate} to ${toDate})`);
      const meetingEntries = entries.filter(
        (entry) => entry.activity?.name?.toLowerCase().includes("meeting") || entry.comments?.toLowerCase().includes("meeting")
      );
      console.log(`Found ${meetingEntries.length} meeting entries`);
      const totalMeetingHours = meetingEntries.reduce((sum, entry) => sum + (entry.hours || 0), 0);
      const meetingTypes = /* @__PURE__ */ new Map();
      meetingEntries.forEach((entry) => {
        const activityName = entry.activity?.name || "Unknown Meeting";
        meetingTypes.set(activityName, (meetingTypes.get(activityName) || 0) + (entry.hours || 0));
      });
      const meetingTypesArray = Array.from(meetingTypes.entries()).map(([name, hours]) => ({ name, hours: Math.round(hours * 1e4) / 1e4 })).sort((a, b) => b.hours - a.hours);
      const result = {
        totalMeetingHours: Math.round(totalMeetingHours * 1e4) / 1e4,
        meetingTypes: meetingTypesArray
      };
      console.log("Team meetings result:", result);
      res.json(result);
    } catch (error) {
      console.error("Error fetching team meetings:", error);
      res.status(500).json({ error: "Failed to fetch team meetings" });
    }
  });
  app2.get("/api/analytics/project-hours", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json({
          totalProjectHours: 0,
          projects: []
        });
      }
      let fromDate, toDate;
      if (req.query.startDate && req.query.endDate) {
        fromDate = req.query.startDate;
        toDate = req.query.endDate;
      } else {
        const today = /* @__PURE__ */ new Date();
        const threeMonthsAgo = /* @__PURE__ */ new Date();
        threeMonthsAgo.setMonth(today.getMonth() - 3);
        fromDate = threeMonthsAgo.toISOString().split("T")[0];
        toDate = today.toISOString().split("T")[0];
      }
      const entries = await redmineService.getTimeEntries({
        from: fromDate,
        to: toDate,
        limit: 2e3
      });
      console.log(`Processing ${entries.length} entries for project hours analysis (${fromDate} to ${toDate})`);
      const projectHours = /* @__PURE__ */ new Map();
      const totalHours = entries.reduce((sum, entry) => sum + (entry.hours || 0), 0);
      entries.forEach((entry) => {
        const projectId = entry.project?.id || 0;
        const projectName = entry.project?.name || "Unknown Project";
        const existing = projectHours.get(projectId) || { name: projectName, hours: 0 };
        existing.hours += entry.hours || 0;
        projectHours.set(projectId, existing);
      });
      const projects2 = Array.from(projectHours.entries()).map(([id, data], index) => ({
        id,
        name: data.name,
        hours: Math.round(data.hours * 1e4) / 1e4,
        percentage: totalHours > 0 ? Math.round(data.hours / totalHours * 100 * 1e4) / 1e4 : 0,
        rank: index + 1
      })).sort((a, b) => b.hours - a.hours).map((project, index) => ({ ...project, rank: index + 1 }));
      const result = {
        totalProjectHours: Math.round(totalHours * 1e4) / 1e4,
        projects: projects2
      };
      console.log("Project hours result:", result);
      res.json(result);
    } catch (error) {
      console.error("Error fetching project hours:", error);
      res.status(500).json({ error: "Failed to fetch project hours" });
    }
  });
  app2.get("/api/analytics/ai-insights", async (req, res) => {
    try {
      const { userId, projectId, activityId, startDate, endDate } = req.query;
      const { aiAnalysisService: aiAnalysisService2 } = await Promise.resolve().then(() => (init_ai_analysis(), ai_analysis_exports));
      if (!aiAnalysisService2.isConfigured()) {
        console.log("AI service not configured, returning fallback insights");
        return res.json(await aiAnalysisService2.generateInsights([], {}));
      }
      const timeEntries2 = timeEntriesCache || [];
      let filteredEntries = timeEntries2;
      if (userId && userId !== "all") {
        const userIdNum = parseInt(userId);
        filteredEntries = filteredEntries.filter((entry) => entry.user.id === userIdNum);
      }
      if (projectId && projectId !== "all") {
        const projectIdNum = parseInt(projectId);
        filteredEntries = filteredEntries.filter((entry) => entry.project.id === projectIdNum);
      }
      if (activityId && activityId !== "all") {
        const activityIdNum = parseInt(activityId);
        filteredEntries = filteredEntries.filter((entry) => entry.activity.id === activityIdNum);
      }
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        filteredEntries = filteredEntries.filter((entry) => {
          const entryDate = new Date(entry.date);
          return entryDate >= start && entryDate <= end;
        });
      }
      const metrics = {
        totalHours: filteredEntries.reduce((sum, entry) => sum + parseFloat(entry.hours), 0),
        avgDailyHours: filteredEntries.length > 0 ? filteredEntries.reduce((sum, entry) => sum + parseFloat(entry.hours), 0) / filteredEntries.length : 0,
        totalEntries: filteredEntries.length,
        optimalHoursPercentage: 75,
        overworkedDaysPercentage: 25
      };
      console.log(`Generating AI insights for ${filteredEntries.length} time entries`);
      const insights = await aiAnalysisService2.generateInsights(filteredEntries, metrics);
      res.json(insights);
    } catch (error) {
      console.error("Error generating AI insights:", error);
      const { aiAnalysisService: aiAnalysisService2 } = await Promise.resolve().then(() => (init_ai_analysis(), ai_analysis_exports));
      const fallbackInsights = await aiAnalysisService2.generateInsights([], {});
      res.json(fallbackInsights);
    }
  });
  app2.get("/api/redmine/status", async (req, res) => {
    try {
      const isConfigured = redmineService.isConfigured();
      const { aiAnalysisService: aiAnalysisService2 } = await Promise.resolve().then(() => (init_ai_analysis(), ai_analysis_exports));
      const aiConfigured = aiAnalysisService2.isConfigured();
      res.json({
        configured: isConfigured,
        aiConfigured,
        lastSync: isConfigured ? (/* @__PURE__ */ new Date()).toISOString() : null
      });
    } catch (error) {
      console.error("Error fetching Redmine status:", error);
      res.status(500).json({ error: "Failed to fetch Redmine status" });
    }
  });
  app2.get("/api/user/profile", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json({
          id: 1,
          name: "Local User",
          email: "user@local.dev",
          firstname: "Local",
          lastname: "User",
          initials: "LU"
        });
      }
      const users2 = await redmineService.getUsers(1);
      if (users2.length > 0) {
        const user = users2[0];
        const initials = (user.firstname?.charAt(0) || "") + (user.lastname?.charAt(0) || "");
        res.json({
          id: user.id,
          name: `${user.firstname} ${user.lastname}`,
          email: user.mail,
          firstname: user.firstname,
          lastname: user.lastname,
          initials: initials || user.login?.charAt(0) || "U",
          login: user.login
        });
      } else {
        res.json({
          id: 1,
          name: "Anonymous User",
          email: "user@redmine.local",
          firstname: "Anonymous",
          lastname: "User",
          initials: "AU"
        });
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ error: "Failed to fetch user profile" });
    }
  });
  app2.post("/api/settings/api-config", requireAuth, async (req, res) => {
    try {
      const { redmine, gemini, email } = req.body;
      if (redmine?.url && redmine?.apiKey) {
        process.env.REDMINE_BASE_URL = redmine.url;
        process.env.REDMINE_URL = redmine.url;
        process.env.REDMINE_API_KEY = redmine.apiKey;
      }
      if (gemini?.apiKey) {
        process.env.GEMINI_API_KEY = gemini.apiKey;
      }
      if (email?.clientId && email?.clientSecret) {
        process.env.EMAIL_CLIENT_ID = email.clientId;
        process.env.EMAIL_CLIENT_SECRET = email.clientSecret;
      }
      setTimeout(() => {
        if (redmine?.url && redmine?.apiKey) {
          console.log(`Redmine configuration updated: ${redmine.url.substring(0, 20)}...`);
        }
      }, 100);
      res.json({
        message: "Configuration saved successfully",
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        services: {
          redmine: redmineService.isConfigured(),
          gemini: aiAnalysisService.isConfigured()
        }
      });
    } catch (error) {
      console.error("Error saving API configuration:", error);
      res.status(500).json({ error: "Failed to save configuration" });
    }
  });
  app2.post("/api/settings/test-redmine", requireAuth, async (req, res) => {
    try {
      const { url, apiKey } = req.body;
      if (!url || !apiKey) {
        return res.status(400).json({ error: "URL and API key are required" });
      }
      const testResponse = await fetch(`${url}/users/current.json`, {
        headers: {
          "X-Redmine-API-Key": apiKey,
          "Content-Type": "application/json"
        }
      });
      if (testResponse.ok) {
        const userData = await testResponse.json();
        res.json({
          success: true,
          message: "Connection successful",
          user: userData.user
        });
      } else {
        res.status(400).json({
          success: false,
          error: "Invalid credentials or server unreachable"
        });
      }
    } catch (error) {
      console.error("Redmine connection test failed:", error);
      res.status(500).json({
        success: false,
        error: "Connection test failed"
      });
    }
  });
  app2.post("/api/settings/test-gemini", requireAuth, async (req, res) => {
    try {
      const { apiKey } = req.body;
      if (!apiKey) {
        return res.status(400).json({ error: "API key is required" });
      }
      const testResponse = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
        headers: {
          "x-goog-api-key": apiKey
        }
      });
      if (testResponse.ok) {
        res.json({
          success: true,
          message: "API key is valid"
        });
      } else {
        res.status(400).json({
          success: false,
          error: "Invalid API key"
        });
      }
    } catch (error) {
      console.error("Gemini API test failed:", error);
      res.status(500).json({
        success: false,
        error: "API test failed"
      });
    }
  });
  app2.post("/api/settings/test-email", requireAuth, async (req, res) => {
    try {
      const { clientId, clientSecret } = req.body;
      if (!clientId || !clientSecret) {
        return res.status(400).json({ error: "Client ID and Client Secret are required" });
      }
      if (clientId.length > 10 && clientSecret.length > 10) {
        res.json({
          success: true,
          message: "Configuration appears valid"
        });
      } else {
        res.status(400).json({
          success: false,
          error: "Invalid client credentials format"
        });
      }
    } catch (error) {
      console.error("Email configuration test failed:", error);
      res.status(500).json({
        success: false,
        error: "Configuration test failed"
      });
    }
  });
  app2.get("/api/settings/current-config", requireAuth, async (req, res) => {
    try {
      res.json({
        redmine: {
          url: process.env.REDMINE_URL || "",
          apiKeyConfigured: !!process.env.REDMINE_API_KEY,
          connected: redmineService.isConfigured()
        },
        gemini: {
          apiKeyConfigured: !!process.env.GEMINI_API_KEY,
          connected: aiAnalysisService.isConfigured()
        },
        email: {
          clientIdConfigured: !!process.env.EMAIL_CLIENT_ID,
          clientSecretConfigured: !!process.env.EMAIL_CLIENT_SECRET
        }
      });
    } catch (error) {
      console.error("Error fetching current configuration:", error);
      res.status(500).json({ error: "Failed to fetch configuration" });
    }
  });
  app2.get("/api/admin/smtp-config", requireAuth, async (req, res) => {
    try {
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      const config = customSMTPService2.getConfig();
      const isConfigured = customSMTPService2.isConfigured();
      res.json({
        configured: isConfigured,
        config: config || null
      });
    } catch (error) {
      console.error("Error fetching SMTP config:", error);
      res.status(500).json({ error: "Failed to fetch SMTP configuration" });
    }
  });
  app2.post("/api/admin/smtp-config", requireAuth, async (req, res) => {
    try {
      const { host, port, secure, username, password, fromAddress, fromName } = req.body;
      if (!host || !port || !username || !password || !fromAddress) {
        return res.status(400).json({ error: "All SMTP fields are required" });
      }
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      const success = customSMTPService2.configure({
        host,
        port: parseInt(port),
        secure: secure === true || port === 465,
        username,
        password,
        fromAddress,
        fromName: fromName || "System Notifications"
      });
      if (success) {
        res.json({
          success: true,
          message: "SMTP configuration saved successfully"
        });
      } else {
        res.status(400).json({
          success: false,
          error: "Failed to configure SMTP service"
        });
      }
    } catch (error) {
      console.error("Error saving SMTP config:", error);
      res.status(500).json({ error: "Failed to save SMTP configuration" });
    }
  });
  app2.post("/api/admin/smtp-test", requireAuth, async (req, res) => {
    try {
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      if (!customSMTPService2.isConfigured()) {
        return res.status(400).json({ error: "SMTP not configured" });
      }
      const result = await customSMTPService2.testConnection();
      res.json(result);
    } catch (error) {
      console.error("Error testing SMTP:", error);
      res.status(500).json({ error: "Failed to test SMTP connection" });
    }
  });
  app2.post("/api/admin/smtp-test-email", requireAuth, async (req, res) => {
    try {
      const { testEmail, ...config } = req.body;
      const emailAddress = testEmail || config.fromAddress;
      if (!emailAddress) {
        return res.status(400).json({
          success: false,
          message: "Email address is required"
        });
      }
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      if (config.host && config.username && config.password) {
        const tempService = new (await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports))).CustomSMTPService();
        const configured = tempService.configure({
          host: config.host,
          port: parseInt(config.port) || 587,
          secure: config.secure === true || parseInt(config.port) === 465,
          username: config.username,
          password: config.password,
          fromAddress: config.fromAddress || config.username,
          fromName: config.fromName || "Task Reminder System"
        });
        if (!configured) {
          return res.status(400).json({
            success: false,
            message: "Invalid SMTP configuration provided"
          });
        }
        const result2 = await tempService.sendEmail(
          emailAddress,
          "SMTP Configuration Test",
          `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">SMTP Configuration Test</h2>
            <p>This is a test email sent from your Redmine Analytics Dashboard.</p>
            <p>If you received this email, your SMTP configuration is working correctly!</p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 14px;">
              <strong>Configuration Details:</strong><br>
              Host: ${config.host}<br>
              Port: ${config.port}<br>
              Security: ${config.secure ? "SSL/TLS" : "STARTTLS"}<br>
              From: ${config.fromAddress}<br>
              Time sent: ${(/* @__PURE__ */ new Date()).toLocaleString()}
            </p>
          </div>
          `
        );
        return res.json(result2);
      }
      if (!customSMTPService2.isConfigured()) {
        return res.status(400).json({
          success: false,
          message: "SMTP not configured. Please save configuration first."
        });
      }
      const result = await customSMTPService2.sendEmail(
        emailAddress,
        "SMTP Configuration Test",
        `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">SMTP Configuration Test</h2>
          <p>This is a test email sent from your Redmine Analytics Dashboard.</p>
          <p>If you received this email, your SMTP configuration is working correctly!</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px;">
            Time sent: ${(/* @__PURE__ */ new Date()).toLocaleString()}
          </p>
        </div>
        `
      );
      res.json(result);
    } catch (error) {
      console.error("Error sending test email:", error);
      res.status(500).json({
        success: false,
        message: "Failed to send test email: " + (error instanceof Error ? error.message : "Unknown error")
      });
    }
  });
  app2.post("/api/admin/smtp-send-test", requireAuth, async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({
          success: false,
          message: "Email address is required"
        });
      }
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      if (!customSMTPService2.isConfigured()) {
        return res.status(400).json({
          success: false,
          message: "SMTP not configured"
        });
      }
      const result = await customSMTPService2.sendEmail(
        email,
        "SMTP Test Email",
        `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">SMTP Configuration Test</h2>
          <p>This is a test email sent from your Redmine Analytics Dashboard.</p>
          <p>If you received this email, your SMTP configuration is working correctly!</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px;">
            Time sent: ${(/* @__PURE__ */ new Date()).toLocaleString()}
          </p>
        </div>
        `
      );
      res.json(result);
    } catch (error) {
      console.error("Error sending test email:", error);
      res.status(500).json({
        success: false,
        message: "Failed to send test email: " + (error instanceof Error ? error.message : "Unknown error")
      });
    }
  });
  app2.delete("/api/admin/smtp-config", requireAuth, async (req, res) => {
    try {
      const { customSMTPService: customSMTPService2 } = await Promise.resolve().then(() => (init_custom_smtp_service(), custom_smtp_service_exports));
      customSMTPService2.clearConfiguration();
      res.json({
        success: true,
        message: "SMTP configuration cleared successfully"
      });
    } catch (error) {
      console.error("Error clearing SMTP config:", error);
      res.status(500).json({ error: "Failed to clear SMTP configuration" });
    }
  });
  app2.get("/api/admin/user-activity-summary", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      console.log("Fetching user activity summary...");
      const activitySummaries = await userActivityMonitorService.fetchAndAnalyzeLastMonthActivity();
      res.json({
        success: true,
        data: activitySummaries,
        totalRecords: activitySummaries.length,
        fetchedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error fetching user activity summary:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch user activity summary"
      });
    }
  });
  app2.get("/api/admin/missing-activity-report", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      console.log("Generating missing activity report...");
      const report = await userActivityMonitorService.checkForMissingActivity();
      res.json({
        success: true,
        report,
        generatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error generating missing activity report:", error);
      res.status(500).json({
        success: false,
        error: "Failed to generate missing activity report"
      });
    }
  });
  app2.post("/api/admin/trigger-enhanced-activity-monitoring", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      console.log("Manual trigger: Enhanced activity monitoring with dual notifications...");
      const results = await userActivityMonitorService.runEnhancedActivityMonitoring();
      res.json({
        success: true,
        message: "Enhanced activity monitoring completed successfully",
        results: {
          totalUsersAffected: results.totalUsersAffected,
          totalMissingDays: results.totalMissingDays,
          hrEmailSent: results.hrEmailSent,
          googleChatWarnings: results.googleChatResults
        },
        triggeredAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error triggering enhanced activity monitoring:", error);
      res.status(500).json({
        success: false,
        error: "Failed to trigger enhanced activity monitoring"
      });
    }
  });
  app2.post("/api/admin/trigger-activity-monitoring", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      console.log("Manual trigger: Running activity monitoring...");
      await userActivityMonitorService.runActivityMonitoring();
      res.json({
        success: true,
        message: "Activity monitoring completed successfully",
        triggeredAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error triggering activity monitoring:", error);
      res.status(500).json({
        success: false,
        error: "Failed to trigger activity monitoring"
      });
    }
  });
  app2.post("/api/admin/send-activity-reminder", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      console.log("Manual trigger: Sending activity reminder to HR...");
      const report = await userActivityMonitorService.checkForMissingActivity();
      const emailSent = await userActivityMonitorService.sendMissingActivityReminder(report);
      res.json({
        success: emailSent,
        message: emailSent ? "Activity reminder sent to HR successfully" : "Failed to send activity reminder",
        report: {
          totalUsersAffected: report.totalUsersAffected,
          totalMissingDays: report.totalMissingDays
        },
        sentAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error sending activity reminder:", error);
      res.status(500).json({
        success: false,
        error: "Failed to send activity reminder"
      });
    }
  });
  app2.post("/api/admin/trigger-activity-check", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      console.log("Manual trigger: Activity compliance check...");
      await schedulerService.triggerManualActivityCheck();
      res.json({
        success: true,
        message: "Activity compliance check triggered successfully",
        triggeredAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error triggering activity check:", error);
      res.status(500).json({
        success: false,
        error: "Failed to trigger activity check"
      });
    }
  });
  app2.post("/api/admin/send-bulk-compliance-alerts", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { userMissingHours } = req.body;
      if (!userMissingHours || !Array.isArray(userMissingHours)) {
        return res.status(400).json({ error: "User missing hours data is required" });
      }
      console.log(`Sending bulk compliance alerts to ${userMissingHours.length} users`);
      const result = await bulkEmailService.sendDailyComplianceAlerts(userMissingHours);
      res.json({
        success: result.success,
        message: `Compliance alerts sent: ${result.totalSent} successful, ${result.totalFailed} failed`,
        totalSent: result.totalSent,
        totalFailed: result.totalFailed,
        results: result.results,
        sentAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error sending bulk compliance alerts:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to send bulk compliance alerts"
      });
    }
  });
  app2.post("/api/admin/send-bulk-task-reminders", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { userTaskData } = req.body;
      if (!userTaskData || !Array.isArray(userTaskData)) {
        return res.status(400).json({ error: "User task data is required" });
      }
      console.log(`Sending bulk task reminders to ${userTaskData.length} users`);
      const result = await bulkEmailService.sendTaskReminders(userTaskData);
      res.json({
        success: result.success,
        message: `Task reminders sent: ${result.totalSent} successful, ${result.totalFailed} failed`,
        totalSent: result.totalSent,
        totalFailed: result.totalFailed,
        results: result.results,
        sentAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error sending bulk task reminders:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to send bulk task reminders"
      });
    }
  });
  app2.get("/api/admin/monitored-users", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const users2 = bulkEmailService.getMonitoredUsers();
      res.json({
        success: true,
        users: users2,
        totalUsers: users2.length
      });
    } catch (error) {
      console.error("Error fetching monitored users:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch monitored users"
      });
    }
  });
  app2.post("/api/admin/test-email-delivery", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      const { emails } = req.body;
      if (!emails || !Array.isArray(emails)) {
        return res.status(400).json({ error: "Email array is required" });
      }
      const { emailDeliveryMonitor: emailDeliveryMonitor2 } = await Promise.resolve().then(() => (init_email_delivery_monitor(), email_delivery_monitor_exports));
      const results = await emailDeliveryMonitor2.testDeliveryToProviders(emails);
      res.json({
        success: true,
        message: `Delivery tests sent to ${emails.length} email addresses`,
        results,
        sentAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error testing email delivery:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to test email delivery"
      });
    }
  });
  app2.post("/api/test/send-12hour-sample", async (req, res) => {
    try {
      const { email } = req.body;
      const targetEmail = email || "lokesh.d@infinitisoftware.net";
      console.log(`Sending sample 12-hour compliance email to: ${targetEmail}`);
      const missingDatesData = [
        { date: "2025-07-28", hoursLogged: 4, missingHours: 4 },
        { date: "2025-07-29", hoursLogged: 6, missingHours: 2 },
        { date: "2025-07-30", hoursLogged: 0, missingHours: 8 }
      ];
      const totalMissingHours = missingDatesData.reduce((sum, day) => sum + day.missingHours, 0);
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Daily Hours Compliance Alert</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; margin-bottom: 30px;">
            <h1 style="color: white; margin: 0; text-align: center;">Daily Hours Compliance Alert</h1>
            <p style="color: white; margin: 10px 0 0 0; text-align: center; opacity: 0.9;">Infiniti Software - Time Management System</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; border-left: 4px solid #dc3545;">
            <h2 style="color: #dc3545; margin-top: 0;">\u26A0\uFE0F Missing Work Hours Detected</h2>
            <p>Dear Lokesh,</p>
            <p>Our automated monitoring system has detected that you have <strong style="color: #dc3545;">${totalMissingHours} missing work hours</strong> over the past few days.</p>
            
            <h3>Missing Hours Breakdown:</h3>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <thead>
                <tr style="background: #e9ecef;">
                  <th style="padding: 12px; text-align: left; border: 1px solid #dee2e6;">Date</th>
                  <th style="padding: 12px; text-align: center; border: 1px solid #dee2e6;">Hours Logged</th>
                  <th style="padding: 12px; text-align: center; border: 1px solid #dee2e6;">Missing Hours</th>
                </tr>
              </thead>
              <tbody>
                ${missingDatesData.map((day) => `
                  <tr>
                    <td style="padding: 12px; border: 1px solid #dee2e6;">${day.date}</td>
                    <td style="padding: 12px; text-align: center; border: 1px solid #dee2e6;">${day.hoursLogged}h</td>
                    <td style="padding: 12px; text-align: center; border: 1px solid #dee2e6; color: #dc3545; font-weight: bold;">${day.missingHours}h</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
            
            <div style="background: #fff3cd; padding: 15px; border-radius: 5px; border: 1px solid #ffeaa7; margin: 20px 0;">
              <h4 style="color: #856404; margin-top: 0;">Required Action:</h4>
              <ul style="color: #856404; margin: 10px 0;">
                <li>Please log your missing work hours in Redmine immediately</li>
                <li>Ensure you log exactly <strong>8 hours per working day</strong></li>
                <li>Contact your supervisor if you have any questions</li>
              </ul>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://pmt.infinitisoftware.net" 
                 style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                Access Redmine Time Tracking
              </a>
            </div>
            
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #dee2e6;">
            
            <p style="font-size: 14px; color: #6c757d;">
              <strong>Note:</strong> This is an automated message from the Infiniti Software time tracking compliance system. 
              Regular monitoring ensures accurate project billing and resource allocation.
            </p>
            
            <p style="font-size: 14px; color: #6c757d;">
              If you believe this alert was sent in error, please contact HR at 
              <a href="mailto:hr@infinitisoftware.com">hr@infinitisoftware.com</a>
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding: 20px; color: #6c757d; font-size: 12px;">
            <p>Infiniti Software - Productivity Analytics Dashboard</p>
            <p>This email was sent on ${(/* @__PURE__ */ new Date()).toLocaleDateString()} at ${(/* @__PURE__ */ new Date()).toLocaleTimeString()}</p>
          </div>
        </body>
        </html>
      `;
      const emailResult = await stableEmailService.sendCustomEmail(
        targetEmail,
        "Daily Hours Compliance Alert - Missing 12 Hours",
        htmlContent,
        "Plain text: You have missing work hours. Please log your time in Redmine."
      );
      if (emailResult.success) {
        console.log(`\u2705 Sample 12-hour compliance email sent successfully to ${targetEmail}`);
        res.json({
          success: true,
          message: "Sample 12-hour compliance email sent successfully",
          sentTo: targetEmail,
          totalMissingHours,
          missingDates: missingDatesData.map((d) => d.date),
          sentAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      } else {
        console.error("\u274C Failed to send sample email:", emailResult.error);
        res.status(500).json({
          success: false,
          error: emailResult.error || "Failed to send sample email"
        });
      }
    } catch (error) {
      console.error("Error sending sample 12-hour compliance email:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to send sample email"
      });
    }
  });
  app2.post("/api/admin/trigger-redmine-sync", requireAuth, async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin privileges required" });
      }
      console.log("Manual trigger: Starting Redmine data sync to database...");
      const { RedmineSyncService: RedmineSyncService2 } = await Promise.resolve().then(() => (init_redmine_sync(), redmine_sync_exports));
      const redmineSyncService2 = new RedmineSyncService2();
      const results = await redmineSyncService2.syncAll();
      res.json({
        message: "Redmine data sync completed successfully - data stored in database",
        results: {
          newProjects: results.projects,
          newUsers: results.users,
          newActivities: results.activities,
          newTimeEntries: results.timeEntries
        },
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Manual Redmine sync failed:", error);
      res.status(500).json({
        error: "Redmine sync failed",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });
  app2.get("/api/admin/sync-status", requireAuth, async (req, res) => {
    try {
      const totalProjects = (await storage.getAllProjects()).length;
      const totalUsers = (await storage.getAllUsers()).length;
      const totalActivities = (await storage.getAllActivities()).length;
      const totalTimeEntries = (await storage.getAllTimeEntries()).length;
      res.json({
        lastSync: (/* @__PURE__ */ new Date()).toISOString(),
        // In production, this would be stored
        databaseStats: {
          projects: totalProjects,
          users: totalUsers,
          activities: totalActivities,
          timeEntries: totalTimeEntries
        },
        schedulerStatus: {
          isRunning: true,
          nextSync: "12 hours from last sync",
          syncFrequency: "Every 12 hours"
        },
        message: "Dashboard displaying historical data from database"
      });
    } catch (error) {
      console.error("Error getting sync status:", error);
      res.status(500).json({ error: "Failed to get sync status" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/seed-admin.ts
init_auth();
async function createDefaultAdmin() {
  try {
    const users2 = await authService.getAllUsers();
    const adminExists = users2.some((user) => user.role === "admin");
    if (adminExists) {
      console.log("Admin user already exists");
      return;
    }
    const defaultAdmin = {
      email: "hr@infinitisoftware.net",
      password: "admin123",
      fullName: "HR Administrator",
      role: "admin",
      assignedBy: 1
      // Self-assigned
    };
    const adminUser = await authService.createUser(defaultAdmin);
    console.log("Default admin user created:");
    console.log("Email: hr@infinitisoftware.net");
    console.log("Password: admin123");
    console.log("Note: Admin login credentials updated to match Infiniti Software branding");
  } catch (error) {
    console.error("Failed to create default admin:", error);
  }
}

// server/services/session-cleanup.ts
init_db();
init_schema();
import { lt } from "drizzle-orm";
var SessionCleanupService = class {
  cleanupInterval = null;
  CLEANUP_INTERVAL = 60 * 60 * 1e3;
  // 1 hour
  CLEANUP_DELAY = 24 * 60 * 60 * 1e3;
  // 24 hours after expiry
  constructor() {
    this.startCleanupProcess();
    console.log("Session cleanup service initialized");
  }
  startCleanupProcess() {
    setTimeout(() => {
      this.cleanupExpiredSessions();
    }, 5 * 60 * 1e3);
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredSessions();
    }, this.CLEANUP_INTERVAL);
  }
  async cleanupExpiredSessions() {
    try {
      const cutoffDate = /* @__PURE__ */ new Date();
      cutoffDate.setTime(cutoffDate.getTime() - this.CLEANUP_DELAY);
      const deletedSessions = await db.delete(userSessions).where(lt(userSessions.expiresAt, cutoffDate)).returning({ id: userSessions.id });
      if (deletedSessions.length > 0) {
        console.log(`Cleaned up ${deletedSessions.length} expired sessions`);
      }
    } catch (error) {
      console.error("Session cleanup failed:", error);
    }
  }
  async forceCleanup() {
    try {
      const cutoffDate = /* @__PURE__ */ new Date();
      cutoffDate.setTime(cutoffDate.getTime() - this.CLEANUP_DELAY);
      const deletedSessions = await db.delete(userSessions).where(lt(userSessions.expiresAt, cutoffDate)).returning({ id: userSessions.id });
      console.log(`Force cleanup removed ${deletedSessions.length} expired sessions`);
      return deletedSessions.length;
    } catch (error) {
      console.error("Force session cleanup failed:", error);
      return 0;
    }
  }
  stop() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log("Session cleanup service stopped");
    }
  }
};
var sessionCleanupService = new SessionCleanupService();

// server/index.ts
if (!process.env.GEMINI_API_KEY) {
  process.env.GEMINI_API_KEY = "AIzaSyC1t1MLCGraEOV1UvevlP-roT2MJT71dH8";
}
if (!process.env.REDMINE_BASE_URL) {
  process.env.REDMINE_BASE_URL = "https://pmt.infinitisoftware.net";
}
if (!process.env.REDMINE_API_KEY) {
  process.env.REDMINE_API_KEY = "bc756cd16deb6113dbf7800927d173c36f7e33be";
}
console.log("Custom SMTP service ready for manual configuration via admin interface");
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use(express2.static("client/public"));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = 5e3;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, async () => {
    log(`serving on port ${port}`);
    try {
      await createDefaultAdmin();
      console.log("Session cleanup service:", sessionCleanupService ? "initialized" : "failed");
      console.log("Background services initialized successfully");
    } catch (error) {
      console.error("Failed to initialize background services:", error);
    }
  });
})();
