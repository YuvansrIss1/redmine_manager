import { createMockRedmineData } from "./server/create-mock-redmine-data";

async function setupMockRedmine() {
  try {
    console.log('Setting up mock Redmine database with PostgreSQL...');
    
    const result = await createMockRedmineData();
    
    console.log('✅ Mock Redmine setup completed successfully!');
    console.log(`📊 Generated ${result.timeEntriesCount} time entries`);
    console.log('🎯 Ready for analytics dashboard testing');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error setting up mock Redmine:', error);
    process.exit(1);
  }
}

setupMockRedmine();