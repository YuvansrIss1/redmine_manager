import { redmineService } from "./redmine";
import { storage } from "../storage";
import type { InsertUser, InsertProject, InsertActivity, InsertTimeEntry } from "@shared/schema";

export class RedmineSyncService {
  /**
   * Sync projects from Redmine to database storage
   */
  async syncProjects(): Promise<number> {
    console.log('📁 Syncing projects from Redmine to database...');
    const redmineProjects = await redmineService.getProjects();
    let newCount = 0;
    
    for (const redmineProject of redmineProjects) {
      const project: InsertProject = {
        name: redmineProject.name,
        description: redmineProject.description || null,
      };
      
      try {
        await storage.createProject(project);
        newCount++;
      } catch (error) {
        // Project might already exist, continue
      }
    }
    
    console.log(`📁 Synced ${newCount} new projects from ${redmineProjects.length} total`);
    return newCount;
  }

  /**
   * Sync users from Redmine to database storage
   */
  async syncUsers(): Promise<number> {
    console.log('👥 Syncing users from Redmine to database...');
    const redmineUsers = await redmineService.getUsers();
    let newCount = 0;
    
    for (const redmineUser of redmineUsers) {
      const user: InsertUser = {
        username: redmineUser.login,
        email: redmineUser.mail,
        fullName: `${redmineUser.firstname} ${redmineUser.lastname}`,
        password: 'temp123', // temporary password
      };
      
      try {
        await storage.createUser(user);
        newCount++;
      } catch (error) {
        // User might already exist, continue
      }
    }
    
    console.log(`👥 Synced ${newCount} new users from ${redmineUsers.length} total`);
    return newCount;
  }

  /**
   * Sync activities from Redmine to database storage
   */
  async syncActivities(): Promise<number> {
    console.log('🎯 Syncing activities from Redmine to database...');
    const redmineActivities = await redmineService.getActivities();
    let newCount = 0;
    
    for (const redmineActivity of redmineActivities) {
      const activity: InsertActivity = {
        name: redmineActivity.name,
        category: this.categorizeActivity(redmineActivity.name),
      };
      
      try {
        await storage.createActivity(activity);
        newCount++;
      } catch (error) {
        // Activity might already exist, continue
      }
    }
    
    console.log(`🎯 Synced ${newCount} new activities from ${redmineActivities.length} total`);
    return newCount;
  }

  /**
   * Sync all time entries from Redmine to local storage
   */
  async syncTimeEntries(days = 180): Promise<void> {
    console.log(`Syncing time entries from last ${days} days...`);
    
    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);
    
    const redmineTimeEntries = await redmineService.getAllTimeEntries({
      from: fromDate.toISOString().split('T')[0],
      to: toDate.toISOString().split('T')[0]
    });
    
    // Get all local projects, users, and activities for mapping
    const projects = await storage.getAllProjects();
    const users = await storage.getAllUsers();
    const activities = await storage.getAllActivities();
    
    let syncedCount = 0;
    
    for (const redmineEntry of redmineTimeEntries) {
      // Find matching local records by name or create mapping
      let project = projects.find(p => p.name === redmineEntry.project.name);
      let user = users.find(u => 
        u.fullName === redmineEntry.user.name || 
        u.username === redmineEntry.user.name ||
        u.fullName.includes(redmineEntry.user.name) ||
        redmineEntry.user.name.includes(u.fullName)
      );
      let activity = activities.find(a => a.name === redmineEntry.activity.name);
      
      // Create missing project if not found
      if (!project) {
        const newProject: InsertProject = {
          name: redmineEntry.project.name,
          description: `Synced from Redmine - ${redmineEntry.project.name}`,
        };
        project = await storage.createProject(newProject);
        projects.push(project);
      }
      
      // Create missing user if not found
      if (!user) {
        const newUser: InsertUser = {
          username: redmineEntry.user.name.toLowerCase().replace(/\s+/g, '.'),
          email: `${redmineEntry.user.name.toLowerCase().replace(/\s+/g, '.')}@company.com`,
          fullName: redmineEntry.user.name,
          password: 'temp123', // temporary password
        };
        user = await storage.createUser(newUser);
        users.push(user);
      }
      
      // Create missing activity if not found
      if (!activity) {
        const newActivity: InsertActivity = {
          name: redmineEntry.activity.name,
          category: this.categorizeActivity(redmineEntry.activity.name),
        };
        activity = await storage.createActivity(newActivity);
        activities.push(activity);
      }
      
      if (project && user && activity) {
        const timeEntry: InsertTimeEntry = {
          userId: user.id,
          projectId: project.id,
          activityId: activity.id,
          hours: parseFloat(redmineEntry.hours.toString()).toFixed(2),
          date: new Date(redmineEntry.spent_on),
          description: redmineEntry.comments || `${redmineEntry.activity.name} work on ${redmineEntry.project.name}`,
          status: 'completed',
          redmineId: redmineEntry.id.toString(),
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
  private categorizeActivity(activityName: string): string {
    const name = activityName.toLowerCase();
    
    if (name.includes('coding') || name.includes('development') || name.includes('programming')) {
      return 'Deep Work';
    } else if (name.includes('meeting') || name.includes('discussion') || name.includes('review')) {
      return 'Communication';
    } else if (name.includes('testing') || name.includes('qa') || name.includes('debug')) {
      return 'Testing';
    } else if (name.includes('planning') || name.includes('analysis') || name.includes('design')) {
      return 'Planning';
    } else if (name.includes('documentation') || name.includes('doc')) {
      return 'Documentation';
    } else {
      return 'Shallow Work';
    }
  }

  /**
   * Full sync of all Redmine data to database
   * Stores data in PostgreSQL database for historical analytics
   */
  async syncAll(): Promise<{ 
    projects: number;
    users: number; 
    activities: number;
    timeEntries: number;
  }> {
    console.log('🔄 Starting full Redmine data sync to database...');
    const startTime = Date.now();
    
    // Get current counts before sync
    const beforeProjects = (await storage.getAllProjects()).length;
    const beforeUsers = (await storage.getAllUsers()).length;
    const beforeActivities = (await storage.getAllActivities()).length;
    const beforeTimeEntries = (await storage.getAllTimeEntries()).length;
    
    await this.syncProjects();
    await this.syncUsers();
    await this.syncActivities();
    await this.syncTimeEntries(365); // Get full year of data
    
    // Get final counts
    const afterProjects = (await storage.getAllProjects()).length;
    const afterUsers = (await storage.getAllUsers()).length;
    const afterActivities = (await storage.getAllActivities()).length;
    const afterTimeEntries = (await storage.getAllTimeEntries()).length;
    
    const duration = (Date.now() - startTime) / 1000;
    const results = {
      projects: afterProjects - beforeProjects,
      users: afterUsers - beforeUsers,
      activities: afterActivities - beforeActivities,
      timeEntries: afterTimeEntries - beforeTimeEntries
    };
    
    console.log(`✅ Full Redmine data sync completed in ${duration}s`);
    console.log(`📊 Synced: ${results.projects} new projects, ${results.users} new users, ${results.activities} new activities, ${results.timeEntries} new time entries`);
    console.log(`📈 Total in database: ${afterProjects} projects, ${afterUsers} users, ${afterActivities} activities, ${afterTimeEntries} time entries`);
    
    return results;
  }

  /**
   * Sync a single issue from Redmine to local database
   */
  async syncSingleIssue(redmineIssueId: number): Promise<void> {
    try {
      const { db } = await import('../db');
      const { issues } = await import('../../shared/schema');
      const { eq } = await import('drizzle-orm');

      // Check if issue already exists in database
      const existingIssue = await db.select()
        .from(issues)
        .where(eq(issues.redmineId, redmineIssueId))
        .limit(1);

      if (existingIssue.length > 0) {
        return; // Issue already exists
      }

      // Get issue from Redmine
      const redmineIssue = await redmineService.getIssue(redmineIssueId);
      if (!redmineIssue) {
        console.error(`Issue ${redmineIssueId} not found in Redmine`);
        return;
      }

      // Insert the issue into our database
      await db.insert(issues).values({
        redmineId: redmineIssue.id,
        projectId: redmineIssue.project?.id || 0,
        assignedUserId: redmineIssue.assigned_to?.id || null,
        subject: redmineIssue.subject || 'No subject',
        description: redmineIssue.description || null,
        status: redmineIssue.status?.name || 'Unknown',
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
}

export const redmineSyncService = new RedmineSyncService();