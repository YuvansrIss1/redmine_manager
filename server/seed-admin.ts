import { authService } from "./auth";
// import { unifiedEmailService } from "./services/unified-email"; // Disabled for compatibility

export async function createDefaultAdmin() {
  try {
    // Check if any admin users exist
    const users = await authService.getAllUsers();
    const adminExists = users.some(user => user.role === 'admin');
    
    if (adminExists) {
      console.log('Admin user already exists');
      return;
    }

    // Create default admin user
    const defaultAdmin = {
      email: 'hr@infinitisoftware.net',
      password: 'admin123',
      fullName: 'HR Administrator',
      role: 'admin' as const,
      assignedBy: 1, // Self-assigned
    };

    const adminUser = await authService.createUser(defaultAdmin);
    console.log('Default admin user created:');
    console.log('Email: hr@infinitisoftware.net');
    console.log('Password: admin123');
    console.log('Note: Admin login credentials updated to match Infiniti Software branding');
    
  } catch (error) {
    console.error('Failed to create default admin:', error);
  }
}