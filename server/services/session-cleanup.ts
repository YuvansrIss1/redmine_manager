import { db } from '../db';
import { userSessions } from '@shared/schema';
import { lt } from 'drizzle-orm';

export class SessionCleanupService {
  private cleanupInterval: NodeJS.Timeout | null = null;
  private readonly CLEANUP_INTERVAL = 60 * 60 * 1000; // 1 hour
  private readonly CLEANUP_DELAY = 24 * 60 * 60 * 1000; // 24 hours after expiry

  constructor() {
    this.startCleanupProcess();
    console.log('Session cleanup service initialized');
  }

  private startCleanupProcess(): void {
    // Initial cleanup after 5 minutes
    setTimeout(() => {
      this.cleanupExpiredSessions();
    }, 5 * 60 * 1000);

    // Regular cleanup every hour
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredSessions();
    }, this.CLEANUP_INTERVAL);
  }

  private async cleanupExpiredSessions(): Promise<void> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setTime(cutoffDate.getTime() - this.CLEANUP_DELAY);

      const deletedSessions = await db
        .delete(userSessions)
        .where(lt(userSessions.expiresAt, cutoffDate))
        .returning({ id: userSessions.id });

      if (deletedSessions.length > 0) {
        console.log(`Cleaned up ${deletedSessions.length} expired sessions`);
      }
    } catch (error) {
      console.error('Session cleanup failed:', error);
    }
  }

  public async forceCleanup(): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setTime(cutoffDate.getTime() - this.CLEANUP_DELAY);

      const deletedSessions = await db
        .delete(userSessions)
        .where(lt(userSessions.expiresAt, cutoffDate))
        .returning({ id: userSessions.id });

      console.log(`Force cleanup removed ${deletedSessions.length} expired sessions`);
      return deletedSessions.length;
    } catch (error) {
      console.error('Force session cleanup failed:', error);
      return 0;
    }
  }

  public stop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log('Session cleanup service stopped');
    }
  }
}

export const sessionCleanupService = new SessionCleanupService();