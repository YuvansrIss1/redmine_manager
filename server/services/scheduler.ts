import { emailReminderService } from './email-reminder';
import { userActivityMonitorService } from './user-activity-monitor';

export class SchedulerService {
  private intervalId: NodeJS.Timeout | null = null;
  private activityIntervalId: NodeJS.Timeout | null = null;
  private isRunning = false;

  /**
   * Start the automated overdue reminder scheduler
   * Checks for overdue issues every hour during business hours (9 AM - 6 PM IST)
   * Also starts user activity monitoring every 12 hours
   */
  start(): void {
    if (this.isRunning) {
      console.log('Scheduler is already running');
      return;
    }

    console.log('Starting overdue reminder and activity monitoring scheduler...');
    
    // Check immediately on startup
    this.checkOverdueIssues();
    this.checkUserActivity();
    
    // Check for overdue issues every hour
    this.intervalId = setInterval(() => {
      this.checkOverdueIssues();
    }, 60 * 60 * 1000); // 1 hour

    // Check user activity every 12 hours
    this.activityIntervalId = setInterval(() => {
      this.checkUserActivity();
    }, 12 * 60 * 60 * 1000); // 12 hours

    this.isRunning = true;
    console.log('Scheduler started - overdue checks every hour, activity monitoring every 12 hours');
  }

  /**
   * Stop the scheduler
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    
    if (this.activityIntervalId) {
      clearInterval(this.activityIntervalId);
      this.activityIntervalId = null;
    }
    
    this.isRunning = false;
    console.log('Overdue reminder and activity monitoring scheduler stopped');
  }

  /**
   * Check if we should send overdue reminders based on time
   */
  private async checkOverdueIssues(): Promise<void> {
    try {
      // Get current time in IST
      const now = new Date();
      const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
      const istTime = new Date(now.getTime() + istOffset);
      const hour = istTime.getUTCHours();

      // Only send reminders during business hours (9 AM - 6 PM IST)
      if (hour < 9 || hour >= 18) {
        console.log(`Skipping overdue check - outside business hours (current IST hour: ${hour})`);
        return;
      }

      console.log(`Checking for overdue issues at ${istTime.toISOString()} IST`);
      await emailReminderService.checkAndSendOverdueReminders();
      
    } catch (error) {
      console.error('Error in scheduled overdue check:', error);
    }
  }

  /**
   * Check user activity and sync Redmine data with enhanced notifications  
   * Runs every 12 hours: Redmine sync + Activity monitoring
   */
  private async checkUserActivity(): Promise<void> {
    try {
      console.log('🔄 Running 12-hour scheduled tasks: Redmine sync + Activity monitoring...');
      
      // Step 1: Sync Redmine data to database
      console.log('📥 Syncing Redmine data to database...');
      const { RedmineSyncService } = await import('./redmine-sync');
      const redmineSyncService = new RedmineSyncService();
      await redmineSyncService.syncAll();
      console.log('✅ Redmine data sync completed - database updated with latest data');
      
      // Step 2: Run enhanced activity monitoring  
      console.log('📊 Running user activity monitoring with dual notifications...');
      const results = await userActivityMonitorService.runEnhancedActivityMonitoring();
      
      if (results.totalUsersAffected > 0) {
        console.log(`Activity monitoring results:
          - Users affected: ${results.totalUsersAffected}
          - Missing days: ${results.totalMissingDays}
          - HR email sent: ${results.hrEmailSent ? 'Yes' : 'No'}
          - Google Chat warnings: ${results.googleChatResults.successful}/${results.totalUsersAffected}
        `);
      } else {
        console.log('All users compliant with 8-hour daily requirement');
      }
      
      console.log('✅ 12-hour scheduled tasks completed successfully');
    } catch (error) {
      console.error('❌ Error in 12-hour scheduled tasks:', error);
    }
  }

  /**
   * Manual trigger for immediate overdue check
   */
  async triggerManualCheck(): Promise<void> {
    console.log('Manual trigger: Checking for overdue issues...');
    await emailReminderService.checkAndSendOverdueReminders();
  }

  /**
   * Manual trigger for immediate activity check with enhanced notifications
   */
  async triggerManualActivityCheck(): Promise<void> {
    console.log('Manual trigger: Enhanced user activity monitoring...');
    await userActivityMonitorService.runEnhancedActivityMonitoring();
  }

  /**
   * Get scheduler status
   */
  getStatus(): { isRunning: boolean; nextCheck: string | null } {
    const nextCheck = this.isRunning ? 
      new Date(Date.now() + 60 * 60 * 1000).toISOString() : 
      null;
      
    return {
      isRunning: this.isRunning,
      nextCheck
    };
  }
}

export const schedulerService = new SchedulerService();