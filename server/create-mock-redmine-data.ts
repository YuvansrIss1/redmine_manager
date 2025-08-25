import { db } from "./db";
import { sql } from "drizzle-orm";

export async function createMockRedmineData() {
  try {
    console.log('Creating mock Redmine data in PostgreSQL...');

    // Drop existing tables if they exist
    await db.execute(sql`DROP TABLE IF EXISTS redmine_time_entries CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS redmine_issues CASCADE`);  
    await db.execute(sql`DROP TABLE IF EXISTS redmine_projects CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS redmine_users CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS redmine_activities CASCADE`);

    // Create Redmine-like tables
    await db.execute(sql`
      CREATE TABLE redmine_users (
        id SERIAL PRIMARY KEY,
        login VARCHAR(255) NOT NULL DEFAULT '',
        firstname VARCHAR(30) NOT NULL DEFAULT '',
        lastname VARCHAR(255) NOT NULL DEFAULT '',
        admin INTEGER NOT NULL DEFAULT 0,
        status INTEGER NOT NULL DEFAULT 1,
        last_login_on TIMESTAMP,
        language VARCHAR(5) DEFAULT '',
        created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.execute(sql`
      CREATE TABLE redmine_projects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL DEFAULT '',
        description TEXT,
        identifier VARCHAR(255) UNIQUE,
        status INTEGER NOT NULL DEFAULT 1,
        is_public INTEGER NOT NULL DEFAULT 1,
        created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.execute(sql`
      CREATE TABLE redmine_activities (
        id SERIAL PRIMARY KEY,
        name VARCHAR(30) NOT NULL DEFAULT '',
        type VARCHAR(255),
        active INTEGER NOT NULL DEFAULT 1,
        position INTEGER,
        is_default INTEGER NOT NULL DEFAULT 0
      )
    `);

    await db.execute(sql`
      CREATE TABLE redmine_issues (
        id SERIAL PRIMARY KEY,
        tracker_id INTEGER NOT NULL,
        project_id INTEGER NOT NULL,
        subject VARCHAR(255) NOT NULL DEFAULT '',
        description TEXT,
        status_id INTEGER NOT NULL,
        assigned_to_id INTEGER,
        priority_id INTEGER NOT NULL,
        author_id INTEGER NOT NULL,
        created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        done_ratio INTEGER NOT NULL DEFAULT 0,
        estimated_hours DECIMAL(10,2),
        FOREIGN KEY (project_id) REFERENCES redmine_projects(id),
        FOREIGN KEY (assigned_to_id) REFERENCES redmine_users(id),
        FOREIGN KEY (author_id) REFERENCES redmine_users(id)
      )
    `);

    await db.execute(sql`
      CREATE TABLE redmine_time_entries (
        id SERIAL PRIMARY KEY,
        project_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        issue_id INTEGER,
        hours DECIMAL(10,2) NOT NULL,
        comments VARCHAR(1024),
        activity_id INTEGER NOT NULL,
        spent_on DATE NOT NULL,
        tyear INTEGER NOT NULL,
        tmonth INTEGER NOT NULL,
        tweek INTEGER NOT NULL,
        created_on TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_on TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES redmine_projects(id),
        FOREIGN KEY (user_id) REFERENCES redmine_users(id),
        FOREIGN KEY (activity_id) REFERENCES redmine_activities(id)
      )
    `);

    // Insert mock activities
    await db.execute(sql`
      INSERT INTO redmine_activities (id, name, type, active, position, is_default) VALUES
      (8, 'Design', 'TimeEntryActivity', 1, 1, 1),
      (9, 'Development', 'TimeEntryActivity', 1, 2, 0),
      (10, 'Testing', 'TimeEntryActivity', 1, 3, 0),
      (11, 'Documentation', 'TimeEntryActivity', 1, 4, 0),
      (12, 'Meeting', 'TimeEntryActivity', 1, 5, 0),
      (13, 'Code Review', 'TimeEntryActivity', 1, 6, 0),
      (14, 'Bug Fix', 'TimeEntryActivity', 1, 7, 0),
      (15, 'Deployment', 'TimeEntryActivity', 1, 8, 0)
    `);

    // Insert mock users (Infiniti Software team)
    await db.execute(sql`
      INSERT INTO redmine_users (id, login, firstname, lastname, admin, status, language) VALUES
      (1, 'admin', 'System', 'Administrator', 1, 1, 'en'),
      (2, 'john.smith', 'John', 'Smith', 0, 1, 'en'),
      (3, 'sarah.johnson', 'Sarah', 'Johnson', 0, 1, 'en'),
      (4, 'mike.wilson', 'Mike', 'Wilson', 0, 1, 'en'),
      (5, 'lisa.brown', 'Lisa', 'Brown', 0, 1, 'en'),
      (6, 'david.garcia', 'David', 'Garcia', 0, 1, 'en'),
      (7, 'emily.davis', 'Emily', 'Davis', 0, 1, 'en'),
      (8, 'james.miller', 'James', 'Miller', 0, 1, 'en'),
      (9, 'anna.taylor', 'Anna', 'Taylor', 0, 1, 'en'),
      (10, 'robert.jones', 'Robert', 'Jones', 0, 1, 'en')
    `);

    // Insert mock projects
    await db.execute(sql`
      INSERT INTO redmine_projects (id, name, description, identifier, status, is_public) VALUES
      (1, 'Analytics Dashboard', 'Main analytics dashboard project for Infiniti Software', 'analytics-dashboard', 1, 1),
      (2, 'Mobile Application', 'Cross-platform mobile application development', 'mobile-app', 1, 1),
      (3, 'Customer Portal', 'Customer self-service portal and management system', 'customer-portal', 1, 1),
      (4, 'API Integration', 'Third-party API integration and microservices', 'api-integration', 1, 1),
      (5, 'DevOps Pipeline', 'CI/CD pipeline and infrastructure automation', 'devops-pipeline', 1, 1),
      (6, 'Data Migration', 'Legacy system data migration project', 'data-migration', 1, 1)
    `);

    // Insert mock issues
    await db.execute(sql`
      INSERT INTO redmine_issues (id, tracker_id, project_id, subject, description, status_id, assigned_to_id, priority_id, author_id, done_ratio, estimated_hours) VALUES
      (1, 1, 1, 'Implement user authentication system', 'Create secure login/logout functionality with session management', 2, 2, 2, 1, 75, 16.0),
      (2, 2, 1, 'Design dashboard UI components', 'Create reusable UI components for the analytics dashboard', 1, 3, 3, 1, 90, 24.0),
      (3, 1, 2, 'Mobile app navigation setup', 'Implement navigation structure for mobile application', 3, 4, 1, 1, 100, 12.0),
      (4, 3, 3, 'Customer registration API', 'Develop API endpoints for customer registration and profile management', 2, 5, 2, 1, 60, 20.0),
      (5, 1, 4, 'Third-party integration framework', 'Build framework for integrating external APIs', 1, 6, 2, 1, 40, 32.0),
      (6, 2, 5, 'CI/CD pipeline configuration', 'Set up automated build and deployment pipeline', 2, 7, 1, 1, 80, 18.0),
      (7, 1, 6, 'Database schema migration', 'Migrate legacy database to new schema structure', 1, 8, 3, 1, 25, 40.0),
      (8, 3, 1, 'Performance optimization', 'Optimize dashboard loading times and query performance', 2, 9, 2, 1, 50, 28.0)
    `);

    // Generate time entries for the last 60 days with realistic patterns
    console.log('Generating time entries for the last 60 days...');
    
    const today = new Date();
    const users = [2, 3, 4, 5, 6, 7, 8, 9, 10]; // Non-admin users
    const projects = [1, 2, 3, 4, 5, 6];
    const activities = [8, 9, 10, 11, 12, 13, 14, 15];

    // Create time entries batch by batch
    for (let day = 0; day < 60; day++) {
      const currentDate = new Date(today);
      currentDate.setDate(today.getDate() - day);
      
      // Skip weekends
      if (currentDate.getDay() === 0 || currentDate.getDay() === 6) continue;

      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;
      const week = getWeekNumber(currentDate);
      const dateStr = currentDate.toISOString().split('T')[0];

      const entries = [];
      
      users.forEach((userId) => {
        // Each user logs 7-9 hours per day with some variation
        const targetHours = 7 + Math.random() * 2;
        const numberOfEntries = Math.floor(Math.random() * 3) + 2; // 2-4 entries per day
        
        for (let entry = 0; entry < numberOfEntries; entry++) {
          const hours = (targetHours / numberOfEntries) + (Math.random() - 0.5) * 0.8;
          const projectId = projects[Math.floor(Math.random() * projects.length)];
          const activityId = activities[Math.floor(Math.random() * activities.length)];
          
          entries.push({
            project_id: projectId,
            user_id: userId,
            hours: Math.round(Math.max(0.25, hours) * 100) / 100, // Minimum 0.25 hours
            activity_id: activityId,
            spent_on: dateStr,
            tyear: year,
            tmonth: month,
            tweek: week,
            comments: getRandomComment(activityId)
          });
        }
      });

      // Insert entries for this day
      if (entries.length > 0) {
        const values = entries.map(entry => 
          `(${entry.project_id}, ${entry.user_id}, ${entry.hours}, ${entry.activity_id}, '${entry.spent_on}', ${entry.tyear}, ${entry.tmonth}, ${entry.tweek}, '${entry.comments}')`
        ).join(',');
        
        await db.execute(sql.raw(`
          INSERT INTO redmine_time_entries (project_id, user_id, hours, activity_id, spent_on, tyear, tmonth, tweek, comments)
          VALUES ${values}
        `));
      }
    }

    // Update sequences to match inserted IDs
    await db.execute(sql`SELECT setval('redmine_users_id_seq', 10)`);
    await db.execute(sql`SELECT setval('redmine_projects_id_seq', 6)`);
    await db.execute(sql`SELECT setval('redmine_activities_id_seq', 15)`);
    await db.execute(sql`SELECT setval('redmine_issues_id_seq', 8)`);

    // Get total count of time entries
    const result = await db.execute(sql`SELECT COUNT(*) as count FROM redmine_time_entries`);
    const count = result.rows[0]?.count || 0;

    console.log(`✓ Successfully created mock Redmine data with ${count} time entries`);
    console.log('✓ Mock Redmine database setup completed successfully!');

    return { success: true, timeEntriesCount: count };

  } catch (error) {
    console.error('Error creating mock Redmine data:', error);
    throw error;
  }
}

function getWeekNumber(date: Date): number {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

function getRandomComment(activityId: number): string {
  const comments: { [key: number]: string[] } = {
    8: [ // Design
      "Working on UI mockups for dashboard",
      "Reviewing design specifications",
      "Creating wireframes and prototypes",
      "Design system updates and refinements"
    ],
    9: [ // Development
      "Implementing new dashboard features",
      "Code refactoring and optimization",
      "API development and integration",
      "Database queries and optimization"
    ],
    10: [ // Testing
      "Unit test development and execution",
      "Integration testing across modules",
      "Bug fixing and validation",
      "Test case review and updates"
    ],
    11: [ // Documentation
      "Technical documentation updates",
      "API documentation and examples",
      "User manual and help content",
      "Code comments and inline docs"
    ],
    12: [ // Meeting
      "Daily standup and planning",
      "Sprint planning and retrospective",
      "Client meeting and requirements",
      "Team collaboration session"
    ],
    13: [ // Code Review
      "Pull request review and feedback",
      "Code quality assessment",
      "Architecture review session",
      "Security and best practices review"
    ],
    14: [ // Bug Fix
      "Critical bug resolution",
      "Performance issue investigation",
      "UI bug fixes and improvements",
      "Data validation and error handling"
    ],
    15: [ // Deployment
      "Production deployment preparation",
      "Environment configuration",
      "Release testing and validation",
      "System monitoring and maintenance"
    ]
  };

  const activityComments = comments[activityId] || ["General development work"];
  return activityComments[Math.floor(Math.random() * activityComments.length)];
}