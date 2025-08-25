import { db } from "../db";
import { 
  redmineUsers, 
  redmineProjects, 
  redmineTimeEntries, 
  redmineActivities, 
  redmineIssues,
  redmineStatuses,
  redmineTrackers,
  redminePriorities,
  type InsertRedmineUser,
  type InsertRedmineProject,
  type InsertRedmineTimeEntry,
  type InsertRedmineActivity,
  type InsertRedmineIssue,
  type InsertRedmineStatus,
  type InsertRedmineTracker,
  type InsertRedminePriority
} from "@shared/schema";

/**
 * Redmine Data Seeder for populating database with sample data
 */
export class RedmineDataSeeder {
  
  /**
   * Seed sample users
   */
  async seedUsers(): Promise<void> {
    console.log('🔄 Seeding sample Redmine users...');
    
    const sampleUsers: InsertRedmineUser[] = [
      {
        redmineId: 1,
        login: 'admin',
        firstname: 'System',
        lastname: 'Administrator',
        mail: 'admin@infinitisoftware.net',
        status: 1,
        adminFlag: true
      },
      {
        redmineId: 2,
        login: 'balamurugan',
        firstname: 'Balamurugan',
        lastname: 'K',
        mail: 'balamurugan@infinitisoftware.net',
        status: 1,
        adminFlag: false
      },
      {
        redmineId: 3,
        login: 'senthil',
        firstname: 'Senthil',
        lastname: 'Kumar',
        mail: 'senthil@infinitisoftware.net',
        status: 1,
        adminFlag: false
      },
      {
        redmineId: 4,
        login: 'priyadharshini',
        firstname: 'Priyadharshini',
        lastname: 'S',
        mail: 'priyadharshini@infinitisoftware.net',
        status: 1,
        adminFlag: false
      },
      {
        redmineId: 5,
        login: 'lokesh',
        firstname: 'Lokesh',
        lastname: 'D',
        mail: 'lokesh.d@infinitisoftware.net',
        status: 1,
        adminFlag: false
      }
    ];

    for (const user of sampleUsers) {
      try {
        await db.insert(redmineUsers).values(user).onConflictDoNothing();
      } catch (error) {
        console.warn(`User ${user.login} might already exist`);
      }
    }
    
    console.log(`✅ Seeded ${sampleUsers.length} sample users`);
  }

  /**
   * Seed sample projects
   */
  async seedProjects(): Promise<void> {
    console.log('🔄 Seeding sample Redmine projects...');
    
    const sampleProjects: InsertRedmineProject[] = [
      {
        redmineId: 1,
        name: 'Qatar Airways - QR',
        description: 'Qatar Airways booking system integration',
        identifier: 'qatar-airways',
        status: 1,
        isPublic: false
      },
      {
        redmineId: 2,
        name: 'CBT',
        description: 'Computer Based Training platform',
        identifier: 'cbt',
        status: 1,
        isPublic: false
      },
      {
        redmineId: 3,
        name: 'Cleartrip',
        description: 'Cleartrip travel booking platform',
        identifier: 'cleartrip',
        status: 1,
        isPublic: false
      },
      {
        redmineId: 4,
        name: 'GroupRM',
        description: 'Group resource management system',
        identifier: 'grouprm',
        status: 1,
        isPublic: false
      },
      {
        redmineId: 5,
        name: 'VoyagerAid - Flight Disruption Management',
        description: 'Flight disruption management system for airlines',
        identifier: 'voyageraid',
        status: 1,
        isPublic: false
      }
    ];

    for (const project of sampleProjects) {
      try {
        await db.insert(redmineProjects).values(project).onConflictDoNothing();
      } catch (error) {
        console.warn(`Project ${project.name} might already exist`);
      }
    }
    
    console.log(`✅ Seeded ${sampleProjects.length} sample projects`);
  }

  /**
   * Seed sample activities
   */
  async seedActivities(): Promise<void> {
    console.log('🔄 Seeding sample Redmine activities...');
    
    const sampleActivities: InsertRedmineActivity[] = [
      { redmineId: 1, name: 'Analysis', isDefault: false, active: true, position: 1 },
      { redmineId: 2, name: 'Development', isDefault: true, active: true, position: 2 },
      { redmineId: 3, name: 'Testing', isDefault: false, active: true, position: 3 },
      { redmineId: 4, name: 'Bug Fixing', isDefault: false, active: true, position: 4 },
      { redmineId: 5, name: 'Code Review', isDefault: false, active: true, position: 5 },
      { redmineId: 6, name: 'Documentation', isDefault: false, active: true, position: 6 },
      { redmineId: 7, name: 'Team Meeting', isDefault: false, active: true, position: 7 },
      { redmineId: 8, name: 'Client Call', isDefault: false, active: true, position: 8 }
    ];

    for (const activity of sampleActivities) {
      try {
        await db.insert(redmineActivities).values(activity).onConflictDoNothing();
      } catch (error) {
        console.warn(`Activity ${activity.name} might already exist`);
      }
    }
    
    console.log(`✅ Seeded ${sampleActivities.length} sample activities`);
  }

  /**
   * Seed sample statuses
   */
  async seedStatuses(): Promise<void> {
    console.log('🔄 Seeding sample Redmine statuses...');
    
    const sampleStatuses: InsertRedmineStatus[] = [
      { redmineId: 1, name: 'New', isClosed: false, position: 1 },
      { redmineId: 2, name: 'In Progress', isClosed: false, position: 2 },
      { redmineId: 3, name: 'Resolved', isClosed: false, position: 3 },
      { redmineId: 4, name: 'Feedback', isClosed: false, position: 4 },
      { redmineId: 5, name: 'Closed', isClosed: true, position: 5 },
      { redmineId: 6, name: 'Rejected', isClosed: true, position: 6 }
    ];

    for (const status of sampleStatuses) {
      try {
        await db.insert(redmineStatuses).values(status).onConflictDoNothing();
      } catch (error) {
        console.warn(`Status ${status.name} might already exist`);
      }
    }
    
    console.log(`✅ Seeded ${sampleStatuses.length} sample statuses`);
  }

  /**
   * Seed sample trackers
   */
  async seedTrackers(): Promise<void> {
    console.log('🔄 Seeding sample Redmine trackers...');
    
    const sampleTrackers: InsertRedmineTracker[] = [
      { redmineId: 1, name: 'Bug', description: 'Bug reports', position: 1 },
      { redmineId: 2, name: 'Feature', description: 'New features', position: 2 },
      { redmineId: 3, name: 'Support', description: 'Support requests', position: 3 },
      { redmineId: 4, name: 'Task', description: 'General tasks', position: 4 }
    ];

    for (const tracker of sampleTrackers) {
      try {
        await db.insert(redmineTrackers).values(tracker).onConflictDoNothing();
      } catch (error) {
        console.warn(`Tracker ${tracker.name} might already exist`);
      }
    }
    
    console.log(`✅ Seeded ${sampleTrackers.length} sample trackers`);
  }

  /**
   * Seed sample priorities
   */
  async seedPriorities(): Promise<void> {
    console.log('🔄 Seeding sample Redmine priorities...');
    
    const samplePriorities: InsertRedminePriority[] = [
      { redmineId: 1, name: 'Low', position: 1, isDefault: false },
      { redmineId: 2, name: 'Normal', position: 2, isDefault: true },
      { redmineId: 3, name: 'High', position: 3, isDefault: false },
      { redmineId: 4, name: 'Urgent', position: 4, isDefault: false },
      { redmineId: 5, name: 'Immediate', position: 5, isDefault: false }
    ];

    for (const priority of samplePriorities) {
      try {
        await db.insert(redminePriorities).values(priority).onConflictDoNothing();
      } catch (error) {
        console.warn(`Priority ${priority.name} might already exist`);
      }
    }
    
    console.log(`✅ Seeded ${samplePriorities.length} sample priorities`);
  }

  /**
   * Seed sample issues
   */
  async seedIssues(): Promise<void> {
    console.log('🔄 Seeding sample Redmine issues...');
    
    const sampleIssues: InsertRedmineIssue[] = [
      {
        redmineId: 1,
        projectId: 1, // Qatar Airways
        trackerId: 2, // Feature
        statusId: 2, // In Progress
        priorityId: 3, // High
        subject: 'Implement new booking flow for Qatar Airways',
        description: 'Develop enhanced booking experience with seat selection',
        assignedToId: 2, // Balamurugan
        authorId: 1, // Admin
        startDate: new Date('2025-01-01'),
        dueDate: new Date('2025-02-15'),
        estimatedHours: 40,
        doneRatio: 60
      },
      {
        redmineId: 2,
        projectId: 2, // CBT
        trackerId: 1, // Bug
        statusId: 1, // New
        priorityId: 2, // Normal
        subject: 'Fix video playback issue in training modules',
        description: 'Videos not loading properly in Chrome browser',
        assignedToId: 3, // Senthil
        authorId: 4, // Priyadharshini
        startDate: new Date('2025-01-15'),
        dueDate: new Date('2025-01-25'),
        estimatedHours: 8,
        doneRatio: 0
      },
      {
        redmineId: 3,
        projectId: 3, // Cleartrip
        trackerId: 2, // Feature
        statusId: 3, // Resolved
        priorityId: 2, // Normal
        subject: 'Add multi-city search functionality',
        description: 'Allow users to search for multi-city trips',
        assignedToId: 4, // Priyadharshini
        authorId: 2, // Balamurugan
        startDate: new Date('2024-12-01'),
        dueDate: new Date('2025-01-10'),
        estimatedHours: 24,
        doneRatio: 100
      }
    ];

    for (const issue of sampleIssues) {
      try {
        await db.insert(redmineIssues).values(issue).onConflictDoNothing();
      } catch (error) {
        console.warn(`Issue ${issue.subject} might already exist`);
      }
    }
    
    console.log(`✅ Seeded ${sampleIssues.length} sample issues`);
  }

  /**
   * Seed sample time entries
   */
  async seedTimeEntries(): Promise<void> {
    console.log('🔄 Seeding sample Redmine time entries...');
    
    // Generate time entries for the last 30 days
    const timeEntries: InsertRedmineTimeEntry[] = [];
    let entryId = 1;
    
    for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
      const date = new Date();
      date.setDate(date.getDate() - dayOffset);
      const dateStr = date.toISOString().split('T')[0];
      
      // Each user logs some hours each day
      const users = [2, 3, 4, 5]; // Balamurugan, Senthil, Priyadharshini, Lokesh
      const projects = [1, 2, 3, 4, 5];
      const activities = [1, 2, 3, 4, 5, 6, 7, 8];
      
      for (const userId of users) {
        // Each user logs 6-8 hours per day across different projects
        const dailyHours = 6 + Math.random() * 2; // 6-8 hours
        let remainingHours = dailyHours;
        
        while (remainingHours > 0 && entryId <= 1000) {
          const projectId = projects[Math.floor(Math.random() * projects.length)];
          const activityId = activities[Math.floor(Math.random() * activities.length)];
          const hours = Math.min(remainingHours, 1 + Math.random() * 3); // 1-4 hours per entry
          
          timeEntries.push({
            redmineId: entryId++,
            projectId,
            userId,
            activityId,
            hours: hours.toFixed(2),
            comments: `Work on project tasks - ${new Date().toDateString()}`,
            spentOn: dateStr
          });
          
          remainingHours -= hours;
        }
      }
    }
    
    // Insert in batches to avoid overwhelming the database
    const batchSize = 50;
    for (let i = 0; i < timeEntries.length; i += batchSize) {
      const batch = timeEntries.slice(i, i + batchSize);
      try {
        await db.insert(redmineTimeEntries).values(batch).onConflictDoNothing();
      } catch (error) {
        console.warn(`Time entry batch ${i / batchSize + 1} might contain duplicates`);
      }
    }
    
    console.log(`✅ Seeded ${timeEntries.length} sample time entries`);
  }

  /**
   * Seed all sample data
   */
  async seedAll(): Promise<{ success: boolean; message: string; counts: any }> {
    try {
      console.log('🚀 Starting complete Redmine database seeding...');
      
      // Seed in dependency order
      await this.seedStatuses();
      await this.seedTrackers();
      await this.seedPriorities();
      await this.seedUsers();
      await this.seedProjects();
      await this.seedActivities();
      await this.seedIssues();
      await this.seedTimeEntries();
      
      // Get final counts
      const userCount = await db.select().from(redmineUsers);
      const projectCount = await db.select().from(redmineProjects);
      const activityCount = await db.select().from(redmineActivities);
      const issueCount = await db.select().from(redmineIssues);
      const timeEntryCount = await db.select().from(redmineTimeEntries);
      
      const counts = {
        users: userCount.length,
        projects: projectCount.length,
        activities: activityCount.length,
        issues: issueCount.length,
        timeEntries: timeEntryCount.length,
        statuses: (await db.select().from(redmineStatuses)).length,
        trackers: (await db.select().from(redmineTrackers)).length,
        priorities: (await db.select().from(redminePriorities)).length
      };
      
      console.log('🎉 Database seeding completed successfully!');
      console.log('📊 Final counts:', counts);
      
      return {
        success: true,
        message: 'Sample Redmine data seeded successfully',
        counts
      };
      
    } catch (error) {
      console.error('❌ Error during database seeding:', error);
      return {
        success: false,
        message: `Seeding failed: ${error}`,
        counts: {}
      };
    }
  }
}

// Export singleton instance
export const redmineDataSeeder = new RedmineDataSeeder();