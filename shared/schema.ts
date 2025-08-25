import { pgTable, text, serial, integer, timestamp, decimal, boolean, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("manager"), // 'admin', 'manager'
  redmineId: integer("redmine_id").unique(),
  redmineLogin: text("redmine_login"),
  isActive: boolean("is_active").default(true).notNull(),
  assignedBy: integer("assigned_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  token: text("token").notNull(), // 6-digit OTP
  expiresAt: timestamp("expires_at").notNull(),
  isUsed: boolean("is_used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userSessions = pgTable("user_sessions", {
  id: text("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  redmineId: integer("redmine_id").unique(),
  parentId: integer("parent_id"),
  status: text("status").default("active"),
  identifier: text("identifier"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // 'Deep Work', 'Shallow Work', 'Meetings', 'Breaks'
});

export const timeEntries = pgTable("time_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  projectId: integer("project_id").notNull(),
  activityId: integer("activity_id").notNull(),
  hours: decimal("hours", { precision: 4, scale: 2 }).notNull(),
  date: timestamp("date").notNull(),
  redmineId: text("redmine_id"),
  status: text("status").notNull(), // 'completed', 'in-progress', 'pending'
  description: text("description"),
});

export const issues = pgTable("issues", {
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
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const emailReminders = pgTable("email_reminders", {
  id: serial("id").primaryKey(),
  issueId: integer("issue_id").references(() => issues.id).notNull(),
  recipientEmail: text("recipient_email").notNull(),
  sentBy: integer("sent_by").references(() => users.id).notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  sentAt: timestamp("sent_at").defaultNow(),
  status: text("status").default("sent"), // 'sent', 'failed', 'pending'
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
});

export const insertTimeEntrySchema = createInsertSchema(timeEntries).omit({
  id: true,
});

export const insertIssueSchema = createInsertSchema(issues).omit({
  id: true,
});

export const insertEmailReminderSchema = createInsertSchema(emailReminders).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
});

export const insertUserSessionSchema = createInsertSchema(userSessions).omit({
  createdAt: true,
});

export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

export type InsertUserSession = z.infer<typeof insertUserSessionSchema>;
export type UserSession = typeof userSessions.$inferSelect;

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;

export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

export type InsertTimeEntry = z.infer<typeof insertTimeEntrySchema>;
export type TimeEntry = typeof timeEntries.$inferSelect;

export type InsertIssue = z.infer<typeof insertIssueSchema>;
export type Issue = typeof issues.$inferSelect;

export type TimeEntryWithDetails = TimeEntry & {
  user: User;
  project: Project;
  activity: Activity;
};

export type IssueWithDetails = Issue & {
  assignedUser: User | null;
  project: Project;
};

export type MetricsSummary = {
  avgDailyHours: number;
  optimalHoursPercentage: number;
  overworkedDaysPercentage: number;
  totalHours: number;
  totalEntries: number;
  activeProjects: number;
  taskEfficiency: number;
  collaborationScore: number;
  weeklyProductivity: number;
};

export type WorkingHoursAnalysis = {
  optimalHours: number;
  overworkedHours: number;
  underutilizedHours: number;
  optimalPercentage: number;
  overworkedPercentage: number;
  underutilizedPercentage: number;
};

export type ActivityBreakdown = {
  category: string;
  hours: number;
  percentage: number;
  keyActivities: string[];
};

export type TeamMeetingAnalysis = {
  totalMeetingHours: number;
  meetingTypes: Array<{
    name: string;
    hours: number;
  }>;
};

// Logo management tables
export const logos = pgTable("logos", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull().default("primary"), // 'primary', 'secondary', 'icon', 'wordmark', 'symbol', 'alternate'
  theme: text("theme").notNull().default("color"), // 'light', 'dark', 'color', 'monochrome'
  usage: text("usage").notNull().default("web"), // 'web', 'print', 'mobile', 'social', 'email', 'all'
  size: text("size").notNull().default("medium"), // 'small', 'medium', 'large', 'extra-large'
  format: text("format").notNull(), // 'svg', 'png', 'jpg', 'webp'
  filename: text("filename").notNull(),
  thumbnailFilename: text("thumbnail_filename").notNull(),
  originalName: text("original_name").notNull(),
  fileSize: integer("file_size").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  tags: text("tags").array().default([]),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertLogoSchema = createInsertSchema(logos);
export const selectLogoSchema = createInsertSchema(logos);

export type Logo = z.infer<typeof selectLogoSchema>;
export type InsertLogo = z.infer<typeof insertLogoSchema>;

export type ProjectWorkingHours = {
  totalProjectHours: number;
  projects: Array<{
    id: number;
    name: string;
    hours: number;
    percentage: number;
    rank: number;
  }>;
};

export type UserIssueStatus = {
  userId: number;
  fullName: string;
  totalIssues: number;
  issuesByStatus: Array<{
    status: string;
    count: number;
  }>;
  issuesByPriority: Array<{
    priority: string;
    count: number;
  }>;
  overdueTasks: number;
  completionRate: number;
  earliestAssigned: string | null;
  nearestDue: string | null;
};

// User activity monitoring tables
export const userActivityMonitoring = pgTable("user_activity_monitoring", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  userEmail: text("user_email").notNull(),
  userName: text("user_name").notNull(),
  date: date("date").notNull(),
  totalHours: decimal("total_hours", { precision: 4, scale: 2 }).notNull().default("0"),
  isCompliant: boolean("is_compliant").default(false).notNull(),
  lastChecked: timestamp("last_checked").defaultNow(),
  redmineUserId: integer("redmine_user_id"),
});

export const activityReminders = pgTable("activity_reminders", {
  id: serial("id").primaryKey(),
  reminderDate: date("reminder_date").notNull(),
  usersCount: integer("users_count").notNull(),
  missingDaysCount: integer("missing_days_count").notNull(),
  emailSentAt: timestamp("email_sent_at").defaultNow(),
  emailStatus: text("email_status").notNull().default("sent"), // 'sent', 'failed'
  recipientEmail: text("recipient_email").notNull().default("hr@infinitisoftware.net"),
});

export const insertUserActivityMonitoringSchema = createInsertSchema(userActivityMonitoring).omit({
  id: true,
});

export const insertActivityRemindersSchema = createInsertSchema(activityReminders).omit({
  id: true,
});

export type InsertUserActivityMonitoring = z.infer<typeof insertUserActivityMonitoringSchema>;
export type UserActivityMonitoring = typeof userActivityMonitoring.$inferSelect;

export type InsertActivityReminders = z.infer<typeof insertActivityRemindersSchema>;
export type ActivityReminders = typeof activityReminders.$inferSelect;

// Redmine database tables for direct database connection
export const redmineUsers = pgTable("redmine_users", {
  id: serial("id").primaryKey(),
  redmineId: integer("redmine_id").unique().notNull(),
  login: text("login").notNull(),
  firstname: text("firstname").notNull(),
  lastname: text("lastname").notNull(),
  mail: text("mail").notNull(),
  status: integer("status").default(1), // 1=active, 3=locked
  adminFlag: boolean("admin_flag").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const redmineProjects = pgTable("redmine_projects", {
  id: serial("id").primaryKey(),
  redmineId: integer("redmine_id").unique().notNull(),
  name: text("name").notNull(),
  description: text("description"),
  identifier: text("identifier").notNull(),
  status: integer("status").default(1), // 1=active, 9=archived
  parentId: integer("parent_id"),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const redmineTimeEntries = pgTable("redmine_time_entries", {
  id: serial("id").primaryKey(),
  redmineId: integer("redmine_id").unique().notNull(),
  projectId: integer("project_id").notNull(),
  issueId: integer("issue_id"),
  userId: integer("user_id").notNull(),
  activityId: integer("activity_id").notNull(),
  hours: decimal("hours", { precision: 4, scale: 2 }).notNull(),
  comments: text("comments"),
  spentOn: date("spent_on").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const redmineActivities = pgTable("redmine_activities", {
  id: serial("id").primaryKey(),
  redmineId: integer("redmine_id").unique().notNull(),
  name: text("name").notNull(),
  isDefault: boolean("is_default").default(false),
  active: boolean("active").default(true),
  position: integer("position").default(1),
});

export const redmineIssues = pgTable("redmine_issues", {
  id: serial("id").primaryKey(),
  redmineId: integer("redmine_id").unique().notNull(),
  projectId: integer("project_id").notNull(),
  trackerId: integer("tracker_id").notNull(),
  statusId: integer("status_id").notNull(),
  priorityId: integer("priority_id").default(4), // Normal priority
  subject: text("subject").notNull(),
  description: text("description"),
  assignedToId: integer("assigned_to_id"),
  authorId: integer("author_id").notNull(),
  parentId: integer("parent_id"),
  startDate: date("start_date"),
  dueDate: date("due_date"),
  estimatedHours: decimal("estimated_hours", { precision: 4, scale: 2 }),
  doneRatio: integer("done_ratio").default(0),
  spentHours: decimal("spent_hours", { precision: 4, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const redmineStatuses = pgTable("redmine_statuses", {
  id: serial("id").primaryKey(),
  redmineId: integer("redmine_id").unique().notNull(),
  name: text("name").notNull(),
  isClosed: boolean("is_closed").default(false),
  position: integer("position").default(1),
});

export const redmineTrackers = pgTable("redmine_trackers", {
  id: serial("id").primaryKey(),
  redmineId: integer("redmine_id").unique().notNull(),
  name: text("name").notNull(),
  description: text("description"),
  position: integer("position").default(1),
});

export const redminePriorities = pgTable("redmine_priorities", {
  id: serial("id").primaryKey(),
  redmineId: integer("redmine_id").unique().notNull(),
  name: text("name").notNull(),
  position: integer("position").default(1),
  isDefault: boolean("is_default").default(false),
});

// Insert schemas for Redmine tables
export const insertRedmineUserSchema = createInsertSchema(redmineUsers).omit({ id: true });
export const insertRedmineProjectSchema = createInsertSchema(redmineProjects).omit({ id: true });
export const insertRedmineTimeEntrySchema = createInsertSchema(redmineTimeEntries).omit({ id: true });
export const insertRedmineActivitySchema = createInsertSchema(redmineActivities).omit({ id: true });
export const insertRedmineIssueSchema = createInsertSchema(redmineIssues).omit({ id: true });
export const insertRedmineStatusSchema = createInsertSchema(redmineStatuses).omit({ id: true });
export const insertRedmineTrackerSchema = createInsertSchema(redmineTrackers).omit({ id: true });
export const insertRedminePrioritySchema = createInsertSchema(redminePriorities).omit({ id: true });

// Type exports for Redmine tables
export type RedmineUser = typeof redmineUsers.$inferSelect;
export type RedmineProject = typeof redmineProjects.$inferSelect;
export type RedmineTimeEntry = typeof redmineTimeEntries.$inferSelect;
export type RedmineActivity = typeof redmineActivities.$inferSelect;
export type RedmineIssue = typeof redmineIssues.$inferSelect;
export type RedmineStatus = typeof redmineStatuses.$inferSelect;
export type RedmineTracker = typeof redmineTrackers.$inferSelect;
export type RedminePriority = typeof redminePriorities.$inferSelect;

export type InsertRedmineUser = z.infer<typeof insertRedmineUserSchema>;
export type InsertRedmineProject = z.infer<typeof insertRedmineProjectSchema>;
export type InsertRedmineTimeEntry = z.infer<typeof insertRedmineTimeEntrySchema>;
export type InsertRedmineActivity = z.infer<typeof insertRedmineActivitySchema>;
export type InsertRedmineIssue = z.infer<typeof insertRedmineIssueSchema>;
export type InsertRedmineStatus = z.infer<typeof insertRedmineStatusSchema>;
export type InsertRedmineTracker = z.infer<typeof insertRedmineTrackerSchema>;
export type InsertRedminePriority = z.infer<typeof insertRedminePrioritySchema>;
