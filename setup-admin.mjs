import { authService } from './server/auth.ts';

async function setupAdmin() {
  try {
    const users = await authService.getAllUsers();
    console.log('Existing users:', users.length);
    
    if (users.length === 0) {
      console.log('Creating default admin user...');
      const defaultAdmin = {
        email: 'hr@infinitisoftware.net',
        password: 'admin123',
        fullName: 'System Administrator',
        role: 'admin',
        assignedBy: 1
      };
      
      await authService.createUser(defaultAdmin);
      console.log('✓ Admin user created successfully');
      console.log('Login credentials:');
      console.log('Email: hr@infinitisoftware.net');
      console.log('Password: admin123');
    } else {
      console.log('Admin user already exists');
      console.log('Try logging in with: hr@infinitisoftware.net / admin123');
    }
  } catch (error) {
    console.error('Setup failed:', error.message);
  }
}

setupAdmin();