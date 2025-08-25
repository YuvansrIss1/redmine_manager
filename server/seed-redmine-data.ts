import { mysqlDb } from "./mysql-connection";
import { redmineUsers, redmineProjects, redmineTimeEntries, redmineIssues, redmineActivities } from "../shared/mysql-schema";

export async function seedRedmineData() {
  try {
    console.log('Starting Redmine data seeding...');

    // Seed activities/enumerations first (referenced by time entries)
    await mysqlDb.insert(redmineActivities).values([
      { id: 8, name: "Design", type: "TimeEntryActivity", active: 1, position: 1, isDefault: 1 },
      { id: 9, name: "Development", type: "TimeEntryActivity", active: 1, position: 2, isDefault: 0 },
      { id: 10, name: "Testing", type: "TimeEntryActivity", active: 1, position: 3, isDefault: 0 },
      { id: 11, name: "Documentation", type: "TimeEntryActivity", active: 1, position: 4, isDefault: 0 },
      { id: 12, name: "Meeting", type: "TimeEntryActivity", active: 1, position: 5, isDefault: 0 },
      { id: 13, name: "Code Review", type: "TimeEntryActivity", active: 1, position: 6, isDefault: 0 },
      { id: 14, name: "Bug Fix", type: "TimeEntryActivity", active: 1, position: 7, isDefault: 0 },
      { id: 15, name: "Deployment", type: "TimeEntryActivity", active: 1, position: 8, isDefault: 0 }
    ]).onDuplicateKeyUpdate({ name: redmineActivities.name });

    // Seed users
    await mysqlDb.insert(redmineUsers).values([
      {
        id: 1,
        login: "admin",
        firstname: "System",
        lastname: "Administrator",
        admin: 1,
        status: 1,
        language: "en",
        createdOn: new Date("2024-01-01T08:00:00Z"),
        updatedOn: new Date("2024-01-01T08:00:00Z")
      },
      {
        id: 2,
        login: "john.smith",
        firstname: "John",
        lastname: "Smith",
        admin: 0,
        status: 1,
        language: "en",
        createdOn: new Date("2024-01-15T08:00:00Z"),
        updatedOn: new Date("2024-01-15T08:00:00Z")
      },
      {
        id: 3,
        login: "sarah.johnson",
        firstname: "Sarah",
        lastname: "Johnson",
        admin: 0,
        status: 1,
        language: "en",
        createdOn: new Date("2024-02-01T08:00:00Z"),
        updatedOn: new Date("2024-02-01T08:00:00Z")
      },
      {
        id: 4,
        login: "mike.wilson",
        firstname: "Mike",
        lastname: "Wilson",
        admin: 0,
        status: 1,
        language: "en",
        createdOn: new Date("2024-02-15T08:00:00Z"),
        updatedOn: new Date("2024-02-15T08:00:00Z")
      },
      {
        id: 5,
        login: "lisa.brown",
        firstname: "Lisa",
        lastname: "Brown",
        admin: 0,
        status: 1,
        language: "en",
        createdOn: new Date("2024-03-01T08:00:00Z"),
        updatedOn: new Date("2024-03-01T08:00:00Z")
      },
      {
        id: 6,
        login: "david.garcia",
        firstname: "David",
        lastname: "Garcia",
        admin: 0,
        status: 1,
        language: "en",
        createdOn: new Date("2024-03-15T08:00:00Z"),
        updatedOn: new Date("2024-03-15T08:00:00Z")
      }
    ]).onDuplicateKeyUpdate({ firstname: redmineUsers.firstname });

    // Seed projects
    await mysqlDb.insert(redmineProjects).values([
      {
        id: 1,
        name: "Analytics Dashboard",
        description: "Main analytics dashboard project for Infiniti Software",
        identifier: "analytics-dashboard",
        status: 1,
        isPublic: 1,
        createdOn: new Date("2024-01-01T08:00:00Z"),
        updatedOn: new Date("2024-01-01T08:00:00Z")
      },
      {
        id: 2,
        name: "Mobile Application",
        description: "Cross-platform mobile application development",
        identifier: "mobile-app",
        status: 1,
        isPublic: 1,
        createdOn: new Date("2024-01-15T08:00:00Z"),
        updatedOn: new Date("2024-01-15T08:00:00Z")
      },
      {
        id: 3,
        name: "Customer Portal",
        description: "Customer self-service portal",
        identifier: "customer-portal",
        status: 1,
        isPublic: 1,
        createdOn: new Date("2024-02-01T08:00:00Z"),
        updatedOn: new Date("2024-02-01T08:00:00Z")
      },
      {
        id: 4,
        name: "API Integration",
        description: "Third-party API integration and services",
        identifier: "api-integration",
        status: 1,
        isPublic: 1,
        createdOn: new Date("2024-02-15T08:00:00Z"),
        updatedOn: new Date("2024-02-15T08:00:00Z")
      }
    ]).onDuplicateKeyUpdate({ name: redmineProjects.name });

    // Generate time entries for the last 30 days
    const timeEntries = [];
    const today = new Date();
    const users = [2, 3, 4, 5, 6]; // Non-admin users
    const projects = [1, 2, 3, 4];
    const activities = [8, 9, 10, 11, 12, 13, 14, 15];

    for (let day = 0; day < 30; day++) {
      const currentDate = new Date(today);
      currentDate.setDate(today.getDate() - day);
      
      // Skip weekends
      if (currentDate.getDay() === 0 || currentDate.getDay() === 6) continue;

      users.forEach((userId, userIndex) => {
        // Each user logs 6-8 hours per day with some variation
        const dailyHours = 6 + Math.random() * 2;
        const numberOfEntries = Math.floor(Math.random() * 3) + 2; // 2-4 entries per day
        
        for (let entry = 0; entry < numberOfEntries; entry++) {
          const hours = dailyHours / numberOfEntries + (Math.random() - 0.5) * 0.5;
          const projectId = projects[Math.floor(Math.random() * projects.length)];
          const activityId = activities[Math.floor(Math.random() * activities.length)];
          
          timeEntries.push({
            projectId,
            authorId: userId,
            userId,
            hours: Math.round(hours * 100) / 100, // Round to 2 decimal places
            activityId,
            spentOn: currentDate.toISOString().split('T')[0],
            tyear: currentDate.getFullYear(),
            tmonth: currentDate.getMonth() + 1,
            tweek: getWeekNumber(currentDate),
            createdOn: new Date(currentDate.getTime() + Math.random() * 86400000), // Random time during the day
            updatedOn: new Date(currentDate.getTime() + Math.random() * 86400000),
            comments: getRandomComment(activityId)
          });
        }
      });
    }

    // Insert time entries in batches
    const batchSize = 50;
    for (let i = 0; i < timeEntries.length; i += batchSize) {
      const batch = timeEntries.slice(i, i + batchSize);
      await mysqlDb.insert(redmineTimeEntries).values(batch);
    }

    // Seed some sample issues
    await mysqlDb.insert(redmineIssues).values([
      {
        id: 1,
        trackerId: 1,
        projectId: 1,
        subject: "Implement user authentication system",
        description: "Create secure login/logout functionality with session management",
        statusId: 2,
        assignedToId: 2,
        priorityId: 2,
        authorId: 1,
        createdOn: new Date("2024-07-15T09:00:00Z"),
        updatedOn: new Date("2024-07-20T14:30:00Z"),
        doneRatio: 75,
        estimatedHours: 16.0
      },
      {
        id: 2,
        trackerId: 2,
        projectId: 1,
        subject: "Design dashboard UI components",
        description: "Create reusable UI components for the analytics dashboard",
        statusId: 1,
        assignedToId: 3,
        priorityId: 3,
        authorId: 1,
        createdOn: new Date("2024-07-18T10:00:00Z"),
        updatedOn: new Date("2024-07-25T16:45:00Z"),
        doneRatio: 90,
        estimatedHours: 24.0
      },
      {
        id: 3,
        trackerId: 1,
        projectId: 2,
        subject: "Mobile app navigation setup",
        description: "Implement navigation structure for mobile application",
        statusId: 3,
        assignedToId: 4,
        priorityId: 1,
        authorId: 1,
        createdOn: new Date("2024-07-20T11:15:00Z"),
        updatedOn: new Date("2024-07-28T13:20:00Z"),
        doneRatio: 100,
        estimatedHours: 12.0
      },
      {
        id: 4,
        trackerId: 3,
        projectId: 3,
        subject: "Customer registration API",
        description: "Develop API endpoints for customer registration and profile management",
        statusId: 2,
        assignedToId: 5,
        priorityId: 2,
        authorId: 1,
        createdOn: new Date("2024-07-22T08:30:00Z"),
        updatedOn: new Date("2024-07-30T17:10:00Z"),
        doneRatio: 60,
        estimatedHours: 20.0
      }
    ]).onDuplicateKeyUpdate({ subject: redmineIssues.subject });

    console.log(`Successfully seeded Redmine database with ${timeEntries.length} time entries`);
    console.log('Redmine data seeding completed successfully');

  } catch (error) {
    console.error('Error seeding Redmine data:', error);
    throw error;
  }
}

function getWeekNumber(date: Date): number {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

function getRandomComment(activityId: number): string {
  const comments = {
    8: [ // Design
      "Working on UI mockups",
      "Reviewing design specifications",
      "Creating wireframes",
      "Design system updates"
    ],
    9: [ // Development
      "Implementing new features",
      "Code refactoring",
      "API development",
      "Database optimization"
    ],
    10: [ // Testing
      "Unit test development",
      "Integration testing",
      "Bug fixing",
      "Test case review"
    ],
    11: [ // Documentation
      "Technical documentation",
      "API documentation updates",
      "User manual updates",
      "Code comments"
    ],
    12: [ // Meeting
      "Daily standup",
      "Sprint planning",
      "Client meeting",
      "Team retrospective"
    ],
    13: [ // Code Review
      "Pull request review",
      "Code quality check",
      "Architecture review",
      "Security review"
    ],
    14: [ // Bug Fix
      "Critical bug resolution",
      "Performance issues",
      "UI bug fixes",
      "Data validation fixes"
    ],
    15: [ // Deployment
      "Production deployment",
      "Environment setup",
      "Release preparation",
      "System monitoring"
    ]
  };

  const activityComments = comments[activityId as keyof typeof comments] || ["General task"];
  return activityComments[Math.floor(Math.random() * activityComments.length)];
}