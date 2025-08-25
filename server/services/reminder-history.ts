import { db } from "../db";
import { issues, emailReminders, users } from "../../shared/schema";
import { eq, desc } from "drizzle-orm";

export interface ReminderHistoryItem {
  id: number;
  recipientEmail: string;
  subject: string;
  message: string;
  sentAt: string;
  status: string;
  senderName: string;
}

export class ReminderHistoryService {
  async getReminderHistory(redmineIssueId: number): Promise<ReminderHistoryItem[]> {
    try {
      // Get the issue from database first
      const issueResult = await db.select()
        .from(issues)
        .where(eq(issues.redmineId, redmineIssueId))
        .limit(1);

      if (issueResult.length === 0) {
        return []; // Return empty array if issue not found in database
      }

      const issue = issueResult[0];

      // Get reminder history for this issue
      const reminderHistory = await db.select({
        id: emailReminders.id,
        recipientEmail: emailReminders.recipientEmail,
        subject: emailReminders.subject,
        message: emailReminders.message,
        sentAt: emailReminders.sentAt,
        status: emailReminders.status,
        senderName: users.fullName
      })
      .from(emailReminders)
      .leftJoin(users, eq(emailReminders.sentBy, users.id))
      .where(eq(emailReminders.issueId, issue.id))
      .orderBy(desc(emailReminders.sentAt));

      return reminderHistory.map(item => ({
        id: item.id,
        recipientEmail: item.recipientEmail,
        subject: item.subject,
        message: item.message,
        sentAt: item.sentAt?.toISOString() || new Date().toISOString(),
        status: item.status || 'sent',
        senderName: item.senderName || 'Unknown'
      }));

    } catch (error) {
      console.error('Error fetching reminder history:', error);
      return [];
    }
  }

  async recordReminderSent(issueId: number, recipientEmail: string, subject: string, message: string, sentBy: number): Promise<void> {
    try {
      await db.insert(emailReminders).values({
        issueId,
        recipientEmail,
        sentBy,
        subject,
        message,
        status: 'sent'
      });
    } catch (error) {
      console.error('Error recording reminder:', error);
    }
  }
}

export const reminderHistoryService = new ReminderHistoryService();