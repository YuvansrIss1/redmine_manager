import { createRedmineDatabase } from "./server/create-redmine-database";
import { seedRedmineData } from "./server/seed-redmine-data";

async function setupMysqlRedmine() {
  try {
    console.log('Setting up MySQL Redmine database...');
    
    // Create database and tables
    await createRedmineDatabase();
    console.log('✓ Database and tables created');
    
    // Seed with mock data
    await seedRedmineData();
    console.log('✓ Mock data inserted');
    
    console.log('MySQL Redmine setup completed successfully!');
    
  } catch (error) {
    console.error('Error setting up MySQL Redmine:', error);
    process.exit(1);
  }
}

setupMysqlRedmine();