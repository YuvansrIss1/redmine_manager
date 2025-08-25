import { mysqlTable, varchar, int, datetime, timestamp, tinyint, float, text, longtext, date, bigint } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";

// Redmine users table (main data source)
export const redmineUsers = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  login: varchar("login", { length: 255 }).notNull().default(""),
  hashedPassword: varchar("hashed_password", { length: 40 }).notNull().default(""),
  firstname: varchar("firstname", { length: 30 }).notNull().default(""),
  lastname: varchar("lastname", { length: 255 }).notNull().default(""),
  admin: tinyint("admin").notNull().default(0),
  status: int("status").notNull().default(1),
  lastLoginOn: datetime("last_login_on"),
  language: varchar("language", { length: 5 }).default(""),
  authSourceId: int("auth_source_id"),
  createdOn: timestamp("created_on"),
  updatedOn: timestamp("updated_on"),
  type: varchar("type", { length: 255 }),
  mailNotification: varchar("mail_notification", { length: 255 }).notNull().default(""),
  salt: varchar("salt", { length: 64 }),
  mustChangePasswd: tinyint("must_change_passwd").notNull().default(0),
  passwdChangedOn: datetime("passwd_changed_on"),
});

// Application user table (for authentication) - separate from Redmine
export const users = mysqlTable("app_users", {
  id: int("id").primaryKey().autoincrement(),
  username: varchar("username", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("manager"), // 'admin', 'manager'
  redmineUserId: int("redmine_user_id"),
  isActive: tinyint("is_active").default(1).notNull(),
  assignedBy: int("assigned_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userSessions = mysqlTable("app_user_sessions", {
  id: varchar("id", { length: 255 }).primaryKey(),
  userId: int("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Redmine projects table
export const redmineProjects = mysqlTable("projects", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull().default(""),
  description: text("description"),
  homepage: varchar("homepage", { length: 255 }).default(""),
  isPublic: tinyint("is_public").notNull().default(1),
  parentId: int("parent_id"),
  createdOn: timestamp("created_on"),
  updatedOn: timestamp("updated_on"),
  identifier: varchar("identifier", { length: 255 }),
  status: int("status").notNull().default(1),
  lft: int("lft"),
  rgt: int("rgt"),
  inheritMembers: tinyint("inherit_members").notNull().default(0),
  defaultVersionId: int("default_version_id"),
  defaultAssignedToId: int("default_assigned_to_id"),
});

// Redmine time entries table
export const redmineTimeEntries = mysqlTable("time_entries", {
  id: int("id").primaryKey().autoincrement(),
  projectId: int("project_id").notNull(),
  authorId: int("author_id"),
  userId: int("user_id").notNull(),
  issueId: int("issue_id"),
  hours: float("hours").notNull(),
  comments: varchar("comments", { length: 1024 }),
  activityId: int("activity_id").notNull(),
  spentOn: date("spent_on").notNull(),
  tyear: int("tyear").notNull(),
  tmonth: int("tmonth").notNull(),
  tweek: int("tweek").notNull(),
  createdOn: datetime("created_on").notNull(),
  updatedOn: datetime("updated_on").notNull(),
});

// Redmine issues table
export const redmineIssues = mysqlTable("issues", {
  id: int("id").primaryKey().autoincrement(),
  trackerId: int("tracker_id").notNull(),
  projectId: int("project_id").notNull(),
  subject: varchar("subject", { length: 255 }).notNull().default(""),
  description: longtext("description"),
  dueDate: date("due_date"),
  categoryId: int("category_id"),
  statusId: int("status_id").notNull(),
  assignedToId: int("assigned_to_id"),
  priorityId: int("priority_id").notNull(),
  fixedVersionId: int("fixed_version_id"),
  authorId: int("author_id").notNull(),
  lockVersion: int("lock_version").notNull().default(0),
  createdOn: timestamp("created_on"),
  updatedOn: timestamp("updated_on"),
  startDate: date("start_date"),
  doneRatio: int("done_ratio").notNull().default(0),
  estimatedHours: float("estimated_hours"),
  parentId: int("parent_id"),
  rootId: int("root_id"),
  lft: int("lft"),
  rgt: int("rgt"),
  isPrivate: tinyint("is_private").notNull().default(0),
  closedOn: datetime("closed_on"),
});

// Redmine activities/enumerations table
export const redmineActivities = mysqlTable("enumerations", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 30 }).notNull().default(""),
  position: int("position"),
  isDefault: tinyint("is_default").notNull().default(0),
  type: varchar("type", { length: 255 }),
  active: tinyint("active").notNull().default(1),
  projectId: int("project_id"),
  parentId: int("parent_id"),
  positionName: varchar("position_name", { length: 30 }),
});

// Create schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertRedmineUserSchema = createInsertSchema(redmineUsers).omit({
  id: true,
});