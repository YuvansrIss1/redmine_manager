import { Router } from "express";
import { redminePostgresStorage } from "./redmine-postgres-storage";

const router = Router();

// Analytics endpoints using MySQL Redmine data
router.get("/api/analytics/metrics", async (req, res) => {
  try {
    const filters = {
      userId: req.query.userId as string || 'all',
      projectId: req.query.projectId as string || 'all',
      activityId: req.query.activityId as string || 'all',
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    };

    // Set default date range if not provided
    if (!filters.startDate || !filters.endDate) {
      const today = new Date();
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(today.getMonth() - 3);
      filters.startDate = threeMonthsAgo.toISOString().split('T')[0];
      filters.endDate = today.toISOString().split('T')[0];
    }

    const analysis = await redminePostgresStorage.getWorkingHoursAnalysis(filters);
    
    res.json({
      avgDailyHours: analysis.averageHoursPerDay,
      optimalHoursPercentage: analysis.totalHours > 0 ? (analysis.optimalHours / analysis.totalHours) * 100 : 0,
      overworkedDaysPercentage: analysis.totalHours > 0 ? (analysis.overworkedHours / analysis.totalHours) * 100 : 0,
      totalHours: analysis.totalHours,
      totalEntries: Object.keys(analysis.dailyHours).length
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    res.status(500).json({ error: "Failed to fetch metrics" });
  }
});

router.get("/api/analytics/working-hours", async (req, res) => {
  try {
    const filters = {
      userId: req.query.userId as string || 'all',
      projectId: req.query.projectId as string || 'all',
      activityId: req.query.activityId as string || 'all',
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    };

    if (!filters.startDate || !filters.endDate) {
      const today = new Date();
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(today.getMonth() - 3);
      filters.startDate = threeMonthsAgo.toISOString().split('T')[0];
      filters.endDate = today.toISOString().split('T')[0];
    }

    const analysis = await redminePostgresStorage.getWorkingHoursAnalysis(filters);
    
    res.json({
      optimalHours: analysis.optimalHours,
      overworkedHours: analysis.overworkedHours,
      underutilizedHours: analysis.underworkedHours,
      optimalPercentage: analysis.totalHours > 0 ? (analysis.optimalHours / analysis.totalHours) * 100 : 0,
      overworkedPercentage: analysis.totalHours > 0 ? (analysis.overworkedHours / analysis.totalHours) * 100 : 0,
      underutilizedPercentage: analysis.totalHours > 0 ? (analysis.underworkedHours / analysis.totalHours) * 100 : 0
    });
  } catch (error) {
    console.error('Error fetching working hours:', error);
    res.status(500).json({ error: "Failed to fetch working hours" });
  }
});

router.get("/api/analytics/activity-breakdown", async (req, res) => {
  try {
    const filters = {
      userId: req.query.userId as string || 'all',
      projectId: req.query.projectId as string || 'all',
      activityId: req.query.activityId as string || 'all',
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    };

    if (!filters.startDate || !filters.endDate) {
      const today = new Date();
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(today.getMonth() - 3);
      filters.startDate = threeMonthsAgo.toISOString().split('T')[0];
      filters.endDate = today.toISOString().split('T')[0];
    }

    const breakdown = await redminePostgresStorage.getActivityBreakdown(filters);
    res.json(breakdown);
  } catch (error) {
    console.error('Error fetching activity breakdown:', error);
    res.status(500).json([]);
  }
});

// Users endpoints
router.get("/api/users", async (req, res) => {
  try {
    const { redmineDatabaseService } = await import('./services/redmine-database');
    const users = await redmineDatabaseService.getUsers();
    res.json(users.map(user => ({
      id: user.id,
      login: user.login,
      firstname: user.firstname,
      lastname: user.lastname,
      fullName: `${user.firstname} ${user.lastname}`,
      admin: user.admin,
      status: user.status
    })));
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Projects endpoints
router.get("/api/projects", async (req, res) => {
  try {
    const { redmineDatabaseService } = await import('./services/redmine-database');
    const projects = await redmineDatabaseService.getProjects();
    res.json(projects.map(project => ({
      id: project.id,
      name: project.name,
      description: project.description,
      identifier: project.identifier,
      status: project.status,
      isPublic: project.is_public
    })));
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

// Activities endpoints
router.get("/api/activities", async (req, res) => {
  try {
    const { redmineDatabaseService } = await import('./services/redmine-database');
    const activities = await redmineDatabaseService.getActivities();
    res.json(activities.map(activity => ({
      id: activity.id,
      name: activity.name,
      type: activity.type,
      active: activity.active
    })));
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ error: "Failed to fetch activities" });
  }
});

// Time entries endpoints
router.get("/api/time-entries", async (req, res) => {
  try {
    const filters = {
      userId: req.query.userId as string || 'all',
      projectId: req.query.projectId as string || 'all',
      activityId: req.query.activityId as string || 'all',
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    };

    if (!filters.startDate || !filters.endDate) {
      const today = new Date();
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(today.getMonth() - 1);
      filters.startDate = oneMonthAgo.toISOString().split('T')[0];
      filters.endDate = today.toISOString().split('T')[0];
    }

    // Use the mock Redmine database service instead
    const { redmineDatabaseService } = await import('./services/redmine-database');
    const entries = await redmineDatabaseService.getTimeEntries({
      from: filters.startDate,
      to: filters.endDate,
      user_id: filters.userId !== 'all' ? parseInt(filters.userId) : undefined,
      project_id: filters.projectId !== 'all' ? parseInt(filters.projectId) : undefined,
      limit: 1000
    });
    
    console.log(`Fetched ${entries.length} time entries with filters:`, filters);
    
    res.json(entries.map(entry => ({
      id: entry.id,
      hours: parseFloat(entry.hours),
      comments: entry.comments,
      spentOn: entry.spent_on,
      user: {
        id: entry.user_id,
        login: entry.user_login,
        fullName: entry.user_name
      },
      project: {
        id: entry.project_id,
        name: entry.project_name,
        identifier: entry.project_identifier
      },
      activity: {
        id: entry.activity_id,
        name: entry.activity_name
      },
      issue: entry.issue_id ? { id: entry.issue_id } : null
    })));
  } catch (error) {
    console.error('Error fetching time entries:', error);
    res.status(500).json({ error: "Failed to fetch time entries" });
  }
});

// Issues endpoints
router.get("/api/issues", async (req, res) => {
  try {
    const filters = {
      userId: req.query.userId as string || 'all',
      projectId: req.query.projectId as string || 'all',
    };

    const issues = await redminePostgresStorage.getIssues(filters);
    res.json(issues.map(issue => ({
      id: issue.id,
      subject: issue.subject,
      description: issue.description,
      statusId: issue.statusId,
      priorityId: issue.priorityId,
      assignedToId: issue.assignedToId,
      authorId: issue.authorId,
      projectId: issue.projectId,
      trackerId: issue.trackerId,
      createdOn: issue.createdOn,
      updatedOn: issue.updatedOn,
      startDate: issue.startDate,
      dueDate: issue.dueDate,
      estimatedHours: issue.estimatedHours,
      doneRatio: issue.doneRatio,
      project: {
        id: issue.projectId,
        name: issue.projectName
      },
      assignedUser: issue.assignedToId ? {
        id: issue.assignedToId,
        login: issue.assignedUserLogin,
        firstname: issue.assignedUserFirstname,
        lastname: issue.assignedUserLastname,
        fullName: `${issue.assignedUserFirstname} ${issue.assignedUserLastname}`
      } : null
    })));
  } catch (error) {
    console.error('Error fetching issues:', error);
    res.status(500).json({ error: "Failed to fetch issues" });
  }
});

// Database status endpoint
router.get("/api/redmine/status", async (req, res) => {
  try {
    // Test database connection by attempting to fetch data
    const status = await redminePostgresStorage.testConnection();
    
    res.json({
      configured: status.connected,
      database: status.connected,
      url: 'Connected to PostgreSQL database with Redmine data',
      userCount: status.userCount,
      timeEntryCount: status.timeEntryCount,
      aiConfigured: false // Keep AI as false for now
    });
  } catch (error) {
    console.error('Database connection error:', error);
    res.json({
      configured: false,
      database: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Add the missing redmine-data endpoints that the frontend is calling
router.get("/api/redmine-data/users", async (req, res) => {
  try {
    const { redmineDatabaseService } = await import('./services/redmine-database');
    const users = await redmineDatabaseService.getUsers();
    res.json(users.map(user => ({
      id: user.id,
      login: user.login,
      firstname: user.firstname,
      lastname: user.lastname,
      fullName: `${user.firstname} ${user.lastname}`
    })));
  } catch (error) {
    console.error('Error fetching Redmine users:', error);
    res.status(500).json({ error: "Failed to fetch Redmine users" });
  }
});

router.get("/api/redmine-data/projects", async (req, res) => {
  try {
    const { redmineDatabaseService } = await import('./services/redmine-database');
    const projects = await redmineDatabaseService.getProjects();
    res.json(projects.map(project => ({
      id: project.id,
      name: project.name,
      description: project.description,
      identifier: project.identifier
    })));
  } catch (error) {
    console.error('Error fetching Redmine projects:', error);
    res.status(500).json({ error: "Failed to fetch Redmine projects" });
  }
});

router.get("/api/redmine-data/activities", async (req, res) => {
  try {
    const { redmineDatabaseService } = await import('./services/redmine-database');
    const activities = await redmineDatabaseService.getActivities();
    res.json(activities.map(activity => ({
      id: activity.id,
      name: activity.name,
      type: activity.type
    })));
  } catch (error) {
    console.error('Error fetching Redmine activities:', error);
    res.status(500).json({ error: "Failed to fetch Redmine activities" });
  }
});

export default router;