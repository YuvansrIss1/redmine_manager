import type { Express } from "express";
import { authService } from "./auth";
import { legacyEmailService } from "./email";
import { z } from "zod";

// Validation schemas
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  email: z.string().email(),
  token: z.string().length(6),
  newPassword: z.string().min(6),
});

const createUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(1),
  role: z.enum(['admin', 'manager']),
});

const updateUserRoleSchema = z.object({
  userId: z.number(),
  role: z.enum(['admin', 'manager']),
});

// Middleware to check authentication
export const requireAuth = async (req: any, res: any, next: any) => {
  try {
    const sessionId = req.cookies?.sessionId || req.headers.authorization?.replace('Bearer ', '');
    
    if (!sessionId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const user = await authService.getUserBySession(sessionId);
    if (!user) {
      return res.status(401).json({ error: 'Invalid session' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication error' });
  }
};

// Middleware to check admin privileges
export const requireAdmin = (req: any, res: any, next: any) => {
  if (!authService.isAdmin(req.user)) {
    return res.status(403).json({ error: 'Admin privileges required' });
  }
  next();
};

export function setupAuthRoutes(app: Express) {
  // Login
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await authService.authenticate(email, password);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const sessionId = await authService.createSession(user.id);
      
      // Set HTTP-only cookie with extended settings for stability
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax', // Changed from 'strict' to 'lax' for better compatibility
        maxAge: 30 * 24 * 60 * 60 * 1000, // Extended to 30 days
        path: '/', // Ensure cookie is available site-wide
      });

      res.json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
        },
        sessionId,
      });
    } catch (error) {
      console.error('Login error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid input', details: error.errors });
      }
      res.status(500).json({ error: 'Login failed' });
    }
  });

  // Logout
  app.post('/api/auth/logout', requireAuth, async (req: any, res) => {
    try {
      const sessionId = req.cookies?.sessionId || req.headers.authorization?.replace('Bearer ', '');
      if (sessionId) {
        await authService.logout(sessionId);
      }
      
      res.clearCookie('sessionId');
      res.json({ message: 'Logged out successfully' });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ error: 'Logout failed' });
    }
  });

  // Get current user
  app.get('/api/auth/me', requireAuth, (req: any, res) => {
    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        fullName: req.user.fullName,
        role: req.user.role,
      },
    });
  });

  // Forgot password - request OTP
  app.post('/api/auth/forgot-password', async (req, res) => {
    try {
      const { email } = forgotPasswordSchema.parse(req.body);
      
      const token = await authService.createPasswordResetToken(email);
      if (!token) {
        // Don't reveal if email exists for security
        return res.json({ message: 'If the email exists, you will receive a reset code' });
      }

      // Get user details for email
      const users = await authService.getAllUsers();
      const user = users.find(u => u.email === email);
      
      if (user) {
        await legacyEmailService.sendPasswordResetOTP(email, token, user.fullName);
      }

      res.json({ message: 'If the email exists, you will receive a reset code' });
    } catch (error) {
      console.error('Forgot password error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid input', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to process request' });
    }
  });

  // Reset password with OTP
  app.post('/api/auth/reset-password', async (req, res) => {
    try {
      const { email, token, newPassword } = resetPasswordSchema.parse(req.body);
      
      const success = await authService.resetPassword(email, token, newPassword);
      if (!success) {
        return res.status(400).json({ error: 'Invalid or expired reset code' });
      }

      res.json({ message: 'Password reset successfully' });
    } catch (error) {
      console.error('Reset password error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid input', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to reset password' });
    }
  });

  // Verify reset token
  app.post('/api/auth/verify-reset-token', async (req, res) => {
    try {
      const { email, token } = z.object({
        email: z.string().email(),
        token: z.string().length(6),
      }).parse(req.body);
      
      const isValid = await authService.verifyPasswordResetToken(email, token);
      res.json({ valid: isValid });
    } catch (error) {
      console.error('Verify token error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid input', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to verify token' });
    }
  });

  // Admin Routes
  
  // Create user (admin only)
  app.post('/api/admin/users', requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const { email, fullName, role } = createUserSchema.parse(req.body);
      
      // Generate temporary password
      const tempPassword = Math.random().toString(36).slice(-8);
      
      const user = await authService.createUser({
        email,
        password: tempPassword,
        fullName,
        role,
        assignedBy: req.user.id,
      });

      // Send welcome email
      await legacyEmailService.sendWelcomeEmail(email, fullName, tempPassword, req.user.fullName);

      res.json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          createdAt: user.createdAt,
        },
        temporaryPassword: tempPassword, // Return for immediate use if needed
      });
    } catch (error) {
      console.error('Create user error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid input', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to create user' });
    }
  });

  // Get all users (admin only)
  app.get('/api/admin/users', requireAuth, requireAdmin, async (req, res) => {
    try {
      const users = await authService.getAllUsers();
      res.json({
        users: users.map(user => ({
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
          assignedBy: user.assignedBy,
        })),
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  });

  // Update user role (admin only)
  app.patch('/api/admin/users/role', requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const { userId, role } = updateUserRoleSchema.parse(req.body);
      
      const success = await authService.updateUserRole(userId, role, req.user.id);
      if (!success) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ message: 'User role updated successfully' });
    } catch (error) {
      console.error('Update user role error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid input', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to update user role' });
    }
  });

  // Deactivate user (admin only)
  app.delete('/api/admin/users/:userId', requireAuth, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }

      const success = await authService.deactivateUser(userId);
      if (!success) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ message: 'User deactivated successfully' });
    } catch (error) {
      console.error('Deactivate user error:', error);
      res.status(500).json({ error: 'Failed to deactivate user' });
    }
  });
}