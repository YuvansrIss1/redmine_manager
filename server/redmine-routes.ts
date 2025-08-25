import { Router } from "express";
import { db } from "./db";
import { sql } from "drizzle-orm";

const router = Router();

// Get all users
router.get("/users", async (req, res) => {
  try {
    const users = await db.execute(sql`
      SELECT id, login, firstname, lastname, admin, status, created_on, updated_on
      FROM redmine_users 
      WHERE status = 1
      ORDER BY lastname, firstname
    `);
    res.json(users.rows);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Get all projects
router.get("/projects", async (req, res) => {
  try {
    const projects = await db.execute(sql`
      SELECT id, name, description, identifier, status, is_public, created_on, updated_on
      FROM redmine_projects 
      WHERE status = 1
      ORDER BY name
    `);
    res.json(projects.rows);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

// Get all activities
router.get("/activities", async (req, res) => {
  try {
    const activities = await db.execute(sql`
      SELECT id, name, type, active, position, is_default
      FROM redmine_activities 
      WHERE active = 1
      ORDER BY position, name
    `);
    res.json(activities.rows);
  } catch (error) {
    console.error("Error fetching activities:", error);
    res.status(500).json({ error: "Failed to fetch activities" });
  }
});

// Get time entries with filters
router.get("/time-entries", async (req, res) => {
  try {
    const { user_id, project_id, from, to, limit = 1000 } = req.query;
    
    let baseQuery = sql`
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
      FROM time_entries te
      JOIN redmine_users u ON te.user_id = u.id
      JOIN redmine_projects p ON te.project_id = p.id
      JOIN redmine_activities a ON te.activity_id = a.id
      WHERE 1=1
    `;

    if (user_id) {
      baseQuery = sql`${baseQuery} AND te.user_id = ${user_id}`;
    }
    
    if (project_id) {
      baseQuery = sql`${baseQuery} AND te.project_id = ${project_id}`;
    }
    
    if (from) {
      baseQuery = sql`${baseQuery} AND te.spent_on >= ${from}`;
    }
    
    if (to) {
      baseQuery = sql`${baseQuery} AND te.spent_on <= ${to}`;
    }

    baseQuery = sql`${baseQuery} ORDER BY te.spent_on DESC, te.created_on DESC LIMIT ${limit}`;
    
    const timeEntries = await db.execute(baseQuery);
    res.json(timeEntries.rows);
  } catch (error) {
    console.error("Error fetching time entries:", error);
    res.status(500).json({ error: "Failed to fetch time entries" });
  }
});

// Get issues
router.get("/issues", async (req, res) => {
  try {
    const { project_id, assigned_to_id, status_id, limit = 100 } = req.query;
    
    let whereClause = "WHERE 1=1";
    const params: any[] = [];
    
    if (project_id) {
      whereClause += ` AND i.project_id = $${params.length + 1}`;
      params.push(project_id);
    }
    
    if (assigned_to_id) {
      whereClause += ` AND i.assigned_to_id = $${params.length + 1}`;
      params.push(assigned_to_id);
    }
    
    if (status_id) {
      whereClause += ` AND i.status_id = $${params.length + 1}`;
      params.push(status_id);
    }

    const query = sql.raw(`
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
      FROM issues i
      JOIN projects p ON i.project_id = p.id
      JOIN redmine_users author ON i.author_id = author.id
      LEFT JOIN redmine_users assigned ON i.assigned_to_id = assigned.id
      ${whereClause}
      ORDER BY i.updated_on DESC
      LIMIT $${params.length + 1}
    `);
    
    params.push(limit);
    
    const issues = await db.execute(query);
    res.json(issues.rows);
  } catch (error) {
    console.error("Error fetching issues:", error);
    res.status(500).json({ error: "Failed to fetch issues" });
  }
});

// Get analytics summary
router.get("/analytics/summary", async (req, res) => {
  try {
    const { from, to } = req.query;
    const fromDate = (from as string) || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const toDate = (to as string) || new Date().toISOString().split('T')[0];

    // Get basic stats first
    const totalEntries = await db.execute(sql`
      SELECT COUNT(*) as total_entries, SUM(hours) as total_hours
      FROM redmine_time_entries 
      WHERE spent_on >= ${fromDate} AND spent_on <= ${toDate}
    `);

    // Total hours by user (simplified)
    const userHours = await db.execute(sql`
      SELECT 
        u.id,
        u.firstname || ' ' || u.lastname as name,
        COALESCE(SUM(te.hours), 0) as total_hours,
        COUNT(te.id) as entries_count
      FROM redmine_users u
      LEFT JOIN redmine_time_entries te ON u.id = te.user_id 
        AND te.spent_on >= ${fromDate} AND te.spent_on <= ${toDate}
      WHERE u.status = 1 AND u.admin = 0
      GROUP BY u.id, u.firstname, u.lastname
      ORDER BY total_hours DESC
    `);

    // Hours by project (simplified)
    const projectHours = await db.execute(sql`
      SELECT 
        p.id,
        p.name,
        COALESCE(SUM(te.hours), 0) as total_hours,
        COUNT(DISTINCT te.user_id) as user_count
      FROM redmine_projects p
      LEFT JOIN redmine_time_entries te ON p.id = te.project_id 
        AND te.spent_on >= ${fromDate} AND te.spent_on <= ${toDate}
      WHERE p.status = 1
      GROUP BY p.id, p.name
      ORDER BY total_hours DESC
    `);

    res.json({
      period: { from: fromDate, to: toDate },
      summary: totalEntries.rows[0] || { total_entries: 0, total_hours: 0 },
      userHours: userHours.rows,
      projectHours: projectHours.rows
    });
  } catch (error) {
    console.error("Error fetching analytics summary:", error);
    res.status(500).json({ error: "Failed to fetch analytics summary" });
  }
});

export default router;