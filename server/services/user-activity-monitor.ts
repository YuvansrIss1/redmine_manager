import { db } from '../db';
import { redmineService, type RedmineTimeEntry } from './redmine';
import { stableEmailService } from './stable-email-service';
import { googleChatService, type UserChatNotification } from './google-chat-service';
import { userActivityMonitoring, activityReminders } from '../../shared/schema';
import { eq, and, gte, lte, sql, desc } from 'drizzle-orm';

export interface UserActivitySummary {
  userId: number;
  userEmail: string;
  userName: string;
  date: string;
  totalHours: number;
  isCompliant: boolean;
  redmineUserId?: number;
}

export interface MissingActivityReport {
  usersWithMissingDays: Array<{
    userId: number;
    userEmail: string;
    userName: string;
    missingDates: string[];
  }>;
  totalUsersAffected: number;
  totalMissingDays: number;
}

export class UserActivityMonitorService {
  private readonly MINIMUM_DAILY_HOURS = 8;
  private readonly REMINDER_INTERVAL_HOURS = 12;
  private readonly HR_EMAIL = 'hr@infinitisoftware.com';

  /**
   * Fetch the last month of user activity data from Redmine and check compliance
   */
  async fetchAndAnalyzeLastMonthActivity(): Promise<UserActivitySummary[]> {
    try {
      if (!redmineService.isConfigured()) {
        console.warn('Redmine not configured. Cannot fetch user activity data.');
        return [];
      }

      // Calculate date range for last 30 days
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      console.log(`Fetching user activity from ${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`);

      // Fetch time entries from Redmine for the last month
      const timeEntries = await this.fetchRedmineTimeEntries(startDate, endDate);
      
      // Get all Redmine users for mapping
      const redmineUsers = await redmineService.getAllUsers();
      const userMap = new Map(redmineUsers.map(u => [u.id, u]));

      // Process and aggregate daily activity data
      const activitySummaries = this.aggregateDailyActivity(timeEntries, userMap);

      // Store activity data in database
      await this.storeActivityData(activitySummaries);

      console.log(`Processed activity data for ${activitySummaries.length} user-days`);
      return activitySummaries;

    } catch (error) {
      console.error('Error fetching and analyzing user activity:', error);
      return [];
    }
  }

  /**
   * Fetch time entries from Redmine for the specified date range
   */
  private async fetchRedmineTimeEntries(startDate: Date, endDate: Date): Promise<RedmineTimeEntry[]> {
    const timeEntries: RedmineTimeEntry[] = [];
    const limit = 100;
    let offset = 0;
    let hasMore = true;

    const formatDate = (date: Date) => date.toISOString().split('T')[0];

    while (hasMore) {
      try {
        const response = await redmineService.getTimeEntries({
          limit,
          offset,
          from: formatDate(startDate),
          to: formatDate(endDate)
        });

        if (response && response.length > 0) {
          timeEntries.push(...response);
          offset += limit;
          hasMore = response.length === limit;
        } else {
          hasMore = false;
        }
      } catch (error) {
        console.error(`Error fetching time entries at offset ${offset}:`, error);
        hasMore = false;
      }
    }

    console.log(`Fetched ${timeEntries.length} time entries from Redmine`);
    return timeEntries;
  }

  /**
   * Aggregate time entries by user and date
   */
  private aggregateDailyActivity(timeEntries: RedmineTimeEntry[], userMap: Map<number, any>): UserActivitySummary[] {
    const activityMap = new Map<string, UserActivitySummary>();

    timeEntries.forEach(entry => {
      const user = userMap.get(entry.user.id);
      if (!user) return;

      const key = `${entry.user.id}-${entry.spent_on}`;
      
      if (!activityMap.has(key)) {
        activityMap.set(key, {
          userId: entry.user.id,
          userEmail: user.mail || `user${entry.user.id}@company.com`,
          userName: `${user.firstname} ${user.lastname}`.trim() || entry.user.name,
          date: entry.spent_on,
          totalHours: 0,
          isCompliant: false,
          redmineUserId: entry.user.id
        });
      }

      const summary = activityMap.get(key)!;
      summary.totalHours += entry.hours;
      summary.isCompliant = summary.totalHours >= this.MINIMUM_DAILY_HOURS;
    });

    return Array.from(activityMap.values());
  }

  /**
   * Store activity data in the database
   */
  private async storeActivityData(activitySummaries: UserActivitySummary[]): Promise<void> {
    for (const summary of activitySummaries) {
      try {
        // Check if record already exists
        const existing = await db
          .select()
          .from(userActivityMonitoring)
          .where(
            and(
              eq(userActivityMonitoring.userId, summary.userId),
              eq(userActivityMonitoring.date, summary.date)
            )
          )
          .limit(1);

        if (existing.length > 0) {
          // Update existing record
          await db
            .update(userActivityMonitoring)
            .set({
              totalHours: summary.totalHours.toString(),
              isCompliant: summary.isCompliant,
              lastChecked: new Date()
            })
            .where(
              and(
                eq(userActivityMonitoring.userId, summary.userId),
                eq(userActivityMonitoring.date, summary.date)
              )
            );
        } else {
          // Insert new record
          await db
            .insert(userActivityMonitoring)
            .values({
              userId: summary.userId,
              userEmail: summary.userEmail,
              userName: summary.userName,
              date: summary.date,
              totalHours: summary.totalHours.toString(),
              isCompliant: summary.isCompliant,
              redmineUserId: summary.redmineUserId
            });
        }
      } catch (error) {
        console.error(`Error storing activity data for user ${summary.userId} on ${summary.date}:`, error);
      }
    }
  }

  /**
   * Check for users with missing daily activity and generate report
   */
  async checkForMissingActivity(): Promise<MissingActivityReport> {
    try {
      // Get last 30 days
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      // Get all users with incomplete daily activity
      const missingActivityData = await db
        .select()
        .from(userActivityMonitoring)
        .where(
          and(
            gte(userActivityMonitoring.date, startDate.toISOString().split('T')[0]),
            lte(userActivityMonitoring.date, endDate.toISOString().split('T')[0]),
            eq(userActivityMonitoring.isCompliant, false)
          )
        )
        .orderBy(userActivityMonitoring.userId, userActivityMonitoring.date);

      // Group by user
      const userMissingMap = new Map<number, {
        userEmail: string;
        userName: string;
        missingDates: string[];
      }>();

      missingActivityData.forEach(record => {
        if (!userMissingMap.has(record.userId)) {
          userMissingMap.set(record.userId, {
            userEmail: record.userEmail,
            userName: record.userName,
            missingDates: []
          });
        }
        userMissingMap.get(record.userId)!.missingDates.push(record.date);
      });

      const usersWithMissingDays = Array.from(userMissingMap.entries()).map(([userId, data]) => ({
        userId,
        userEmail: data.userEmail,
        userName: data.userName,
        missingDates: data.missingDates
      }));

      const totalMissingDays = usersWithMissingDays.reduce(
        (sum, user) => sum + user.missingDates.length,
        0
      );

      return {
        usersWithMissingDays,
        totalUsersAffected: usersWithMissingDays.length,
        totalMissingDays
      };

    } catch (error) {
      console.error('Error checking for missing activity:', error);
      return {
        usersWithMissingDays: [],
        totalUsersAffected: 0,
        totalMissingDays: 0
      };
    }
  }

  /**
   * Send email reminder to HR with missing activity report
   */
  async sendMissingActivityReminder(report: MissingActivityReport): Promise<boolean> {
    try {
      if (report.totalUsersAffected === 0) {
        console.log('No missing activity found. Skipping email reminder.');
        return true;
      }

      // Check if we've already sent a reminder in the last 12 hours
      const twelveHoursAgo = new Date();
      twelveHoursAgo.setHours(twelveHoursAgo.getHours() - this.REMINDER_INTERVAL_HOURS);

      const recentReminder = await db
        .select()
        .from(activityReminders)
        .where(gte(activityReminders.emailSentAt, twelveHoursAgo))
        .orderBy(desc(activityReminders.emailSentAt))
        .limit(1);

      if (recentReminder.length > 0) {
        console.log('Activity reminder already sent within the last 12 hours. Skipping.');
        return true;
      }

      // Generate email content
      const emailSubject = `Daily Activity Compliance Alert - ${report.totalUsersAffected} Users Missing Required Hours`;
      const emailHtml = this.generateActivityReminderEmail(report);

      // Send email
      const emailResult = await stableEmailService.sendEmail(
        this.HR_EMAIL,
        emailSubject,
        emailHtml
      );

      // Record the reminder
      await db
        .insert(activityReminders)
        .values({
          reminderDate: new Date().toISOString().split('T')[0],
          usersCount: report.totalUsersAffected,
          missingDaysCount: report.totalMissingDays,
          emailStatus: emailResult.success ? 'sent' : 'failed',
          recipientEmail: this.HR_EMAIL
        });

      if (emailResult.success) {
        console.log(`Activity reminder email sent successfully to ${this.HR_EMAIL}`);
        return true;
      } else {
        console.error('Failed to send activity reminder email:', emailResult.error);
        return false;
      }

    } catch (error) {
      console.error('Error sending missing activity reminder:', error);
      return false;
    }
  }

  /**
   * Generate HTML email content for activity reminder
   */
  private generateActivityReminderEmail(report: MissingActivityReport): string {
    const currentDate = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    let userListHtml = '';
    report.usersWithMissingDays.forEach(user => {
      const missingDatesFormatted = user.missingDates
        .map(date => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
        .join(', ');
      
      userListHtml += `
        <tr style="border-bottom: 1px solid #e5e5e5;">
          <td style="padding: 12px; border-right: 1px solid #e5e5e5;">${user.userName}</td>
          <td style="padding: 12px; border-right: 1px solid #e5e5e5;">${user.userEmail}</td>
          <td style="padding: 12px; border-right: 1px solid #e5e5e5;">${user.missingDates.length}</td>
          <td style="padding: 12px;">${missingDatesFormatted}</td>
        </tr>
      `;
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Daily Activity Compliance Alert</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background-color: #f4f4f4;">
        <div style="max-width: 800px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e74c3c;">
            <h1 style="color: #e74c3c; margin: 0; font-size: 24px;">🚨 Daily Activity Compliance Alert</h1>
            <p style="color: #666; margin: 10px 0 0 0; font-size: 16px;">${currentDate}</p>
          </div>

          <!-- Summary -->
          <div style="background-color: #fff3f3; padding: 20px; border-radius: 8px; border-left: 4px solid #e74c3c; margin-bottom: 25px;">
            <h2 style="color: #c0392b; margin: 0 0 15px 0; font-size: 18px;">📊 Summary</h2>
            <div style="display: flex; justify-content: space-between; flex-wrap: wrap;">
              <div style="margin-bottom: 10px;">
                <strong style="color: #e74c3c;">${report.totalUsersAffected}</strong> users affected
              </div>
              <div style="margin-bottom: 10px;">
                <strong style="color: #e74c3c;">${report.totalMissingDays}</strong> total missing days
              </div>
              <div style="margin-bottom: 10px;">
                Required: <strong>${this.MINIMUM_DAILY_HOURS} hours/day</strong>
              </div>
            </div>
          </div>

          <!-- Users Table -->
          <div style="margin-bottom: 25px;">
            <h2 style="color: #2c3e50; margin: 0 0 15px 0; font-size: 18px;">👥 Users with Missing Daily Hours</h2>
            <div style="overflow-x: auto;">
              <table style="width: 100%; border-collapse: collapse; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                <thead>
                  <tr style="background-color: #34495e;">
                    <th style="padding: 15px; text-align: left; color: white; font-weight: bold;">Employee Name</th>
                    <th style="padding: 15px; text-align: left; color: white; font-weight: bold;">Email</th>
                    <th style="padding: 15px; text-align: left; color: white; font-weight: bold;">Missing Days</th>
                    <th style="padding: 15px; text-align: left; color: white; font-weight: bold;">Dates</th>
                  </tr>
                </thead>
                <tbody>
                  ${userListHtml}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Actions Required -->
          <div style="background-color: #fff9e6; padding: 20px; border-radius: 8px; border-left: 4px solid #f39c12; margin-bottom: 25px;">
            <h2 style="color: #d68910; margin: 0 0 15px 0; font-size: 18px;">⚡ Actions Required</h2>
            <ul style="margin: 0; padding-left: 20px;">
              <li style="margin-bottom: 8px;">Review each employee's time tracking compliance</li>
              <li style="margin-bottom: 8px;">Follow up with employees who have missing daily hours</li>
              <li style="margin-bottom: 8px;">Ensure proper time tracking procedures are being followed</li>
              <li style="margin-bottom: 8px;">Consider additional training if patterns persist</li>
            </ul>
          </div>

          <!-- Footer -->
          <div style="text-align: center; padding-top: 20px; border-top: 1px solid #e5e5e5; color: #666; font-size: 14px;">
            <p style="margin: 0;">
              This automated report is generated every 12 hours when compliance issues are detected.<br>
              <strong>Infiniti Software</strong> - HR Analytics System
            </p>
            <p style="margin: 10px 0 0 0; font-size: 12px;">
              Report generated on ${new Date().toLocaleString('en-US')}
            </p>
          </div>

        </div>
      </body>
      </html>
    `;
  }

  /**
   * Send Google Chat warnings to individual users with missing activity
   */
  async sendUserGoogleChatWarnings(report: MissingActivityReport): Promise<{
    successful: number;
    failed: number;
    results: Array<{ userEmail: string; success: boolean; error?: string }>;
  }> {
    try {
      if (report.totalUsersAffected === 0 || !googleChatService.isConfigured()) {
        console.log('No users to notify or Google Chat not configured. Skipping user warnings.');
        return { successful: 0, failed: 0, results: [] };
      }

      // Convert missing activity report to Google Chat notifications
      const notifications: UserChatNotification[] = report.usersWithMissingDays.map(user => ({
        userEmail: user.userEmail,
        userName: user.userName,
        missingDates: user.missingDates,
        totalMissingHours: user.missingDates.length * this.MINIMUM_DAILY_HOURS
      }));

      console.log(`Sending Google Chat warnings to ${notifications.length} users with missing activity...`);

      // Send bulk warnings via Google Chat
      const results = await googleChatService.sendBulkUserWarnings(notifications);

      console.log(`Google Chat warnings completed: ${results.successful} successful, ${results.failed} failed`);
      return results;

    } catch (error) {
      console.error('Error sending Google Chat warnings:', error);
      return { successful: 0, failed: 0, results: [] };
    }
  }

  /**
   * Enhanced activity monitoring with dual notifications (HR email + user Google Chat)
   */
  async runEnhancedActivityMonitoring(): Promise<{
    totalUsersAffected: number;
    totalMissingDays: number;
    hrEmailSent: boolean;
    googleChatResults: {
      successful: number;
      failed: number;
    };
  }> {
    try {
      console.log('🔍 Starting enhanced user activity monitoring with dual notifications...');

      // Fetch and analyze last month's activity
      await this.fetchAndAnalyzeLastMonthActivity();

      // Check for missing activity and generate report
      const report = await this.checkForMissingActivity();

      if (report.totalUsersAffected === 0) {
        console.log('✅ All users are compliant with daily 8-hour requirement.');
        return {
          totalUsersAffected: 0,
          totalMissingDays: 0,
          hrEmailSent: false,
          googleChatResults: { successful: 0, failed: 0 }
        };
      }

      console.log(`⚠️  Found ${report.totalUsersAffected} users with ${report.totalMissingDays} missing days total.`);

      // 1️⃣ Send HR email notification (to hr@infinitisoftware.com)
      console.log('📧 Sending HR email notification...');
      const hrEmailSent = await this.sendMissingActivityReminder(report);

      // 2️⃣ Send Google Chat warnings to individual users
      console.log('💬 Sending Google Chat warnings to individual users...');
      const googleChatResults = await this.sendUserGoogleChatWarnings(report);

      // Summary
      console.log(`
        📊 Activity monitoring completed successfully:
        - Users affected: ${report.totalUsersAffected}
        - Missing days: ${report.totalMissingDays}
        - HR email sent: ${hrEmailSent ? '✅' : '❌'}
        - Google Chat warnings: ${googleChatResults.successful}/${report.totalUsersAffected} successful
      `);

      return {
        totalUsersAffected: report.totalUsersAffected,
        totalMissingDays: report.totalMissingDays,
        hrEmailSent,
        googleChatResults: {
          successful: googleChatResults.successful,
          failed: googleChatResults.failed
        }
      };

    } catch (error) {
      console.error('Error in enhanced activity monitoring:', error);
      return {
        totalUsersAffected: 0,
        totalMissingDays: 0,
        hrEmailSent: false,
        googleChatResults: { successful: 0, failed: 0 }
      };
    }
  }

  /**
   * Main monitoring function - fetches data and sends reminders if needed
   * @deprecated Use runEnhancedActivityMonitoring for dual notifications
   */
  async runActivityMonitoring(): Promise<void> {
    try {
      console.log('Starting user activity monitoring check...');

      // Fetch and analyze last month's activity
      await this.fetchAndAnalyzeLastMonthActivity();

      // Check for missing activity and generate report
      const report = await this.checkForMissingActivity();

      // Send reminder if there are issues
      if (report.totalUsersAffected > 0) {
        await this.sendMissingActivityReminder(report);
        console.log(`Activity monitoring completed. Found ${report.totalUsersAffected} users with missing days.`);
      } else {
        console.log('Activity monitoring completed. All users are compliant.');
      }

    } catch (error) {
      console.error('Error in activity monitoring:', error);
    }
  }
}

export const userActivityMonitorService = new UserActivityMonitorService();