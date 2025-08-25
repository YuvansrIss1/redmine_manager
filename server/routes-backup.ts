import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { redmineService } from "./services/redmine";
import { aiAnalysisService } from "./services/ai-analysis";
import { redmineSyncService } from "./services/redmine-sync";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all users
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Get all projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  // Get all activities
  app.get("/api/activities", async (req, res) => {
    try {
      const activities = await storage.getAllActivities();
      res.json(activities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // Simple cache for time entries to prevent multiple simultaneous API calls
  let timeEntriesCache: any = null;
  let cacheExpiry: number = 0;
  let isLoading = false;

  // Get time entries with details - optimized for performance
  app.get("/api/time-entries", async (req, res) => {
    try {
      if (!redmineService.isConfigured()) {
        return res.json([]);
      }

      // Check if cache is valid (30 minutes)
      const now = Date.now();
      if (timeEntriesCache && now < cacheExpiry) {
        return res.json(timeEntriesCache);
      }

      // If already loading, return existing cache or empty array
      if (isLoading) {
        return res.json(timeEntriesCache || []);
      }

      isLoading = true;

      try {
        console.log('Fetching time entries for past 30 days');
        
        // Fetch limited data for better performance (last 30 days, max 500 entries)
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);
        
        const fromDate = thirtyDaysAgo.toISOString().split('T')[0];
        const toDate = today.toISOString().split('T')[0];

        const redmineEntries = await redmineService.getTimeEntries({
          from: fromDate,
          to: toDate,
          limit: 500
        });

        console.log(`Fetched ${redmineEntries.length} time entries`);

        // Transform the entries
        const transformedEntries = redmineEntries.map(entry => ({
          id: entry.id,
          userId: entry.user.id,
          projectId: entry.project.id,
          activityId: entry.activity.id,
          hours: entry.hours.toString(),
          date: new Date(entry.spent_on).toISOString(),
          description: entry.comments || `${entry.activity.name} work on ${entry.project.name}`,
          status: 'completed',
          redmineId: entry.id,
          user: {
            id: entry.user.id,
            username: entry.user.name.toLowerCase().replace(/\s+/g, '.'),
            email: `${entry.user.name.toLowerCase().replace(/\s+/g, '.')}@company.com`,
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
            category: entry.activity.name.toLowerCase().includes('meeting') ? 'Meetings' : 
                     entry.activity.name.toLowerCase().includes('development') ? 'Deep Work' : 'Shallow Work'
          }
        }));

        // Update cache (30 minutes)
        timeEntriesCache = transformedEntries;
        cacheExpiry = Date.now() + (30 * 60 * 1000);
        
        res.json(transformedEntries);
      } finally {
        isLoading = false;
      }
    } catch (error) {
      isLoading = false;
      console.error('Error fetching time entries:', error);
      res.status(500).json({ error: "Failed to fetch time entries" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}