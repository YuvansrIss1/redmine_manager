import { mysqlAuth } from "./mysql-auth";

async function createMySQLAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await mysqlAuth.getUserByEmail('hr@infinitisoftware.net');
    
    if (existingAdmin) {
      console.log('Admin user already exists:', existingAdmin.email);
      return;
    }

    // Create new admin user
    const adminUser = await mysqlAuth.createUser({
      username: 'hradmin',
      email: 'hr@infinitisoftware.net',
      password: 'admin123',
      fullName: 'HR Administrator',
      role: 'admin',
    });

    console.log('Created admin user:', adminUser);
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
}

// Run the function if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  createMySQLAdmin();
}