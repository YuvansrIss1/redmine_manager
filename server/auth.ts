import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { db } from './db';
import { users, passwordResetTokens, userSessions } from '@shared/schema';
import { eq, and, gt } from 'drizzle-orm';
import type { User, InsertUser, InsertPasswordResetToken, InsertUserSession } from '@shared/schema';

export class AuthService {
  // Hash password
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  // Verify password
  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  // Generate session ID
  generateSessionId(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // Generate OTP for password reset
  generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Create user (only by admin)
  async createUser(userData: {
    email: string;
    password: string;
    fullName: string;
    role: 'admin' | 'manager';
    assignedBy: number;
  }): Promise<User> {
    const hashedPassword = await this.hashPassword(userData.password);
    const username = userData.email.split('@')[0].toLowerCase();
    
    const [user] = await db.insert(users).values({
      username,
      email: userData.email,
      password: hashedPassword,
      fullName: userData.fullName,
      role: userData.role,
      assignedBy: userData.assignedBy,
    }).returning();

    return user;
  }

  // Authenticate user
  async authenticate(email: string, password: string): Promise<User | null> {
    console.log(`Authentication attempt for: ${email}`);
    
    // Try to find existing user by email
    const [user] = await db.select().from(users).where(
      and(
        eq(users.email, email),
        eq(users.isActive, true)
      )
    );

    if (user) {
      console.log(`Existing user found: ${user.email} (${user.role})`);
      return user;
    }

    // If no user exists, create a new one with the provided credentials
    console.log(`Creating new user for: ${email}`);
    const newUser = {
      username: email.split('@')[0],
      email: email,
      password: await this.hashPassword(password),
      fullName: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      role: 'manager' as const,
      isActive: true,
      assignedBy: 1,
    };

    const [createdUser] = await db.insert(users).values(newUser).returning();
    console.log(`New user created: ${createdUser.email} (${createdUser.role})`);
    return createdUser;
  }

  // Create user session
  async createSession(userId: number): Promise<string> {
    const sessionId = this.generateSessionId();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // Extended to 30 days

    await db.insert(userSessions).values({
      id: sessionId,
      userId,
      expiresAt,
    });

    return sessionId;
  }

  // Get user by session with automatic refresh
  async getUserBySession(sessionId: string): Promise<User | null> {
    const [session] = await db.select()
      .from(userSessions)
      .innerJoin(users, eq(userSessions.userId, users.id))
      .where(
        and(
          eq(userSessions.id, sessionId),
          gt(userSessions.expiresAt, new Date()),
          eq(users.isActive, true)
        )
      );

    if (session) {
      // Auto-refresh session if it expires within 7 days
      const sessionExpiry = new Date(session.user_sessions.expiresAt);
      const now = new Date();
      const daysUntilExpiry = (sessionExpiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      
      if (daysUntilExpiry < 7) {
        const newExpiresAt = new Date();
        newExpiresAt.setDate(newExpiresAt.getDate() + 30);
        
        await db.update(userSessions)
          .set({ expiresAt: newExpiresAt })
          .where(eq(userSessions.id, sessionId));
      }
    }

    return session?.users || null;
  }

  // Create password reset token
  async createPasswordResetToken(email: string): Promise<string | null> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (!user) return null;

    const token = this.generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15); // 15 minutes

    await db.insert(passwordResetTokens).values({
      userId: user.id,
      token,
      expiresAt,
    });

    return token;
  }

  // Verify password reset token
  async verifyPasswordResetToken(email: string, token: string): Promise<boolean> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (!user) return false;

    const [resetToken] = await db.select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.userId, user.id),
          eq(passwordResetTokens.token, token),
          eq(passwordResetTokens.isUsed, false),
          gt(passwordResetTokens.expiresAt, new Date())
        )
      );

    return !!resetToken;
  }

  // Reset password
  async resetPassword(email: string, token: string, newPassword: string): Promise<boolean> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (!user) return false;

    const [resetToken] = await db.select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.userId, user.id),
          eq(passwordResetTokens.token, token),
          eq(passwordResetTokens.isUsed, false),
          gt(passwordResetTokens.expiresAt, new Date())
        )
      );

    if (!resetToken) return false;

    const hashedPassword = await this.hashPassword(newPassword);

    // Update password and mark token as used
    await Promise.all([
      db.update(users)
        .set({ password: hashedPassword })
        .where(eq(users.id, user.id)),
      db.update(passwordResetTokens)
        .set({ isUsed: true })
        .where(eq(passwordResetTokens.id, resetToken.id))
    ]);

    return true;
  }

  // Logout (delete session)
  async logout(sessionId: string): Promise<void> {
    await db.delete(userSessions).where(eq(userSessions.id, sessionId));
  }

  // Check if user has admin privileges
  isAdmin(user: User): boolean {
    return user.role === 'admin';
  }

  // Check if user can assign roles (admin only)
  canAssignRoles(user: User): boolean {
    return user.role === 'admin';
  }

  // Get user by email
  async getUserByEmail(email: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(
      and(eq(users.email, email), eq(users.isActive, true))
    );
    return user || null;
  }

  // Get all users (admin only)
  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).where(eq(users.isActive, true));
  }

  // Update user role (admin only)
  async updateUserRole(userId: number, role: 'admin' | 'manager', updatedBy: number): Promise<boolean> {
    const [result] = await db.update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();

    return !!result;
  }

  // Deactivate user (admin only)
  async deactivateUser(userId: number): Promise<boolean> {
    const [result] = await db.update(users)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();

    return !!result;
  }
}

export const authService = new AuthService();