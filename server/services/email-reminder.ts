import { db } from '../db';
import { issues } from '@shared/schema';
import { redmineService } from './redmine';
import { legacyEmailService } from '../email';
import { lt, eq, and, isNull } from 'drizzle-orm';

interface OverdueIssue {
  id: number;
  redmineId: number;
  subject: string;
  description: string;
  assigneeEmail: string;
  assigneeName: string;
  projectName: string;
  dueDate: string;
  priority: string;
  status: string;
  daysOverdue: number;
}

export class EmailReminderService {
  constructor() {
    // Multi-email service handles all provider configurations
  }

  /**
   * Check for overdue issues and send reminder emails
   */
  async checkAndSendOverdueReminders(): Promise<void> {
    try {
      if (!redmineService.isConfigured()) {
        console.log('Redmine not configured - skipping overdue checks');
        return;
      }

      console.log('Checking for overdue issues...');
      
      // Get all active issues from Redmine
      const allIssues = await redmineService.getIssues({
        limit: 1000
      });

      if (!allIssues?.length) {
        console.log('No issues found');
        return;
      }

      // Filter overdue issues
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Start of today

      const overdueIssues: OverdueIssue[] = allIssues
        .filter(issue => {
          if (!issue.due_date || !issue.assigned_to) return false;
          
          const dueDate = new Date(issue.due_date);
          dueDate.setHours(23, 59, 59, 999); // End of due date
          
          return dueDate < today;
        })
        .map(issue => {
          const dueDate = new Date(issue.due_date!);
          const diffTime = today.getTime() - dueDate.getTime();
          const daysOverdue = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          return {
            id: issue.id,
            redmineId: issue.id,
            subject: issue.subject,
            description: issue.description || '',
            assigneeEmail: this.getEmailFromUser(issue.assigned_to),
            assigneeName: issue.assigned_to.name,
            projectName: issue.project.name,
            dueDate: issue.due_date!,
            priority: issue.priority?.name || 'Normal',
            status: issue.status?.name || 'Unknown',
            daysOverdue
          };
        });

      if (overdueIssues.length === 0) {
        console.log('No overdue issues found');
        return;
      }

      console.log(`Found ${overdueIssues.length} overdue issues`);

      // Group issues by assignee email
      const issuesByAssignee = this.groupIssuesByAssignee(overdueIssues);

      // Send reminder emails
      for (const [email, userIssues] of Array.from(issuesByAssignee.entries())) {
        await this.sendOverdueReminderEmail(email, userIssues);
      }

      console.log(`Sent reminder emails to ${issuesByAssignee.size} assignees`);

    } catch (error) {
      console.error('Error checking overdue issues:', error);
    }
  }

  /**
   * Generate email from Redmine user object
   */
  private getEmailFromUser(user: any): string {
    if (user.mail) return user.mail;
    
    // Generate email based on name if not available
    const name = user.name || user.login || 'user';
    return `${name.toLowerCase().replace(/\s+/g, '.')}@infinitisoftware.net`;
  }

  /**
   * Group overdue issues by assignee email
   */
  private groupIssuesByAssignee(issues: OverdueIssue[]): Map<string, OverdueIssue[]> {
    const groupedIssues = new Map<string, OverdueIssue[]>();
    
    for (const issue of issues) {
      const existing = groupedIssues.get(issue.assigneeEmail) || [];
      existing.push(issue);
      groupedIssues.set(issue.assigneeEmail, existing);
    }
    
    return groupedIssues;
  }

  /**
   * Send overdue reminder email to assignee
   */
  async sendOverdueReminderEmail(assigneeEmail: string, overdueIssues: OverdueIssue[]): Promise<boolean> {
    const assigneeName = overdueIssues[0].assigneeName;
    
    // Format issues for multi-email service
    const formattedIssues = overdueIssues.map(issue => ({
      subject: issue.subject,
      projectName: issue.projectName,
      dueDate: issue.dueDate,
      priority: issue.priority,
      redmineId: issue.redmineId
    }));

    try {
      // Send individual reminders for each issue
      let allSuccess = true;
      for (const issue of overdueIssues) {
        const success = await legacyEmailService.sendTaskReminder(
          assigneeEmail,
          assigneeName,
          issue.redmineId,
          issue.subject,
          issue.projectName,
          new Date(issue.dueDate),
          issue.priority,
          'System Administrator'
        );
        if (!success) allSuccess = false;
      }

      console.log(`Sent overdue reminder to ${assigneeEmail} for ${overdueIssues.length} issue(s)`);
      return allSuccess;
    } catch (error) {
      console.error(`Failed to send reminder email to ${assigneeEmail}:`, error);
      return false;
    }
  }

  /**
   * Generate email content for overdue issues
   */
  private generateEmailContent(assigneeName: string, overdueIssues: OverdueIssue[]) {
    const totalIssues = overdueIssues.length;
    const isPlural = totalIssues > 1;
    
    const subject = `Overdue Task Reminder: ${totalIssues} ${isPlural ? 'tasks' : 'task'} requiring your attention`;
    
    // Sort issues by days overdue (most overdue first)
    const sortedIssues = [...overdueIssues].sort((a, b) => b.daysOverdue - a.daysOverdue);
    
    const text = `
Dear ${assigneeName},

This is an automated reminder that you have ${totalIssues} overdue ${isPlural ? 'tasks' : 'task'} that ${isPlural ? 'require' : 'requires'} your immediate attention:

${sortedIssues.map((issue, index) => `
${index + 1}. ${issue.subject}
   Project: ${issue.projectName}
   Due Date: ${new Date(issue.dueDate).toLocaleDateString()}
   Days Overdue: ${issue.daysOverdue}
   Priority: ${issue.priority}
   Status: ${issue.status}
`).join('')}

Please take immediate action to complete these tasks or update their status and due dates accordingly.

If you need assistance or have any questions regarding these tasks, please contact your project manager or team lead.

Thank you for your attention to this matter.

Best regards,
Human Resources
Infiniti Software Solutions
hr@infinitisoftware.net

---
This is an automated message from the Time Tracking System.
    `.trim();

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Overdue Task Reminder</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; background-color: #f5f5f5; }
        .container { max-width: 700px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e74c3c; }
        .header h1 { color: #e74c3c; margin: 0; font-size: 24px; }
        .alert { background-color: #f8d7da; border: 1px solid #f5c6cb; border-radius: 4px; padding: 15px; margin: 20px 0; color: #721c24; }
        .task { background-color: #f8f9fa; border-left: 4px solid #e74c3c; padding: 15px; margin: 15px 0; border-radius: 4px; }
        .task-title { font-weight: bold; color: #2c3e50; margin-bottom: 8px; font-size: 16px; }
        .task-details { font-size: 14px; color: #5d6d7e; }
        .task-details div { margin: 4px 0; }
        .overdue-badge { background-color: #e74c3c; color: white; padding: 3px 8px; border-radius: 12px; font-size: 12px; font-weight: bold; }
        .priority-high { color: #e74c3c; font-weight: bold; }
        .priority-normal { color: #f39c12; }
        .priority-low { color: #27ae60; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; }
        .footer-signature { margin-top: 15px; font-weight: bold; color: #2c3e50; }
        .footer-disclaimer { margin-top: 20px; font-size: 12px; color: #9ca3af; font-style: italic; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>⚠️ Overdue Task Reminder</h1>
        </div>
        
        <p>Dear <strong>${assigneeName}</strong>,</p>
        
        <div class="alert">
            <strong>Action Required:</strong> You have <strong>${totalIssues}</strong> overdue ${isPlural ? 'tasks' : 'task'} that ${isPlural ? 'require' : 'requires'} your immediate attention.
        </div>
        
        <div style="margin: 25px 0;">
            ${sortedIssues.map((issue, index) => `
                <div class="task">
                    <div class="task-title">${index + 1}. ${issue.subject}</div>
                    <div class="task-details">
                        <div><strong>Project:</strong> ${issue.projectName}</div>
                        <div><strong>Due Date:</strong> ${new Date(issue.dueDate).toLocaleDateString()} <span class="overdue-badge">${issue.daysOverdue} day${issue.daysOverdue !== 1 ? 's' : ''} overdue</span></div>
                        <div><strong>Priority:</strong> <span class="priority-${issue.priority.toLowerCase()}">${issue.priority}</span></div>
                        <div><strong>Status:</strong> ${issue.status}</div>
                        ${issue.description ? `<div><strong>Description:</strong> ${issue.description.substring(0, 200)}${issue.description.length > 200 ? '...' : ''}</div>` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
        
        <p><strong>Next Steps:</strong></p>
        <ul>
            <li>Complete the overdue tasks as soon as possible</li>
            <li>Update the task status if work is in progress</li>
            <li>Adjust due dates if needed and provide justification</li>
            <li>Contact your project manager if you need assistance</li>
        </ul>
        
        <p>If you have any questions regarding these tasks, please contact your project manager or team lead immediately.</p>
        
        <div class="footer">
            <div class="footer-signature">
                Best regards,<br>
                <strong>Human Resources</strong><br>
                Infiniti Software Solutions<br>
                <a href="mailto:hr@infinitisoftware.net">hr@infinitisoftware.net</a>
            </div>
            
            <div class="footer-disclaimer">
                This is an automated message from the Time Tracking System. Please do not reply to this email.
            </div>
        </div>
    </div>
</body>
</html>
    `;

    return { subject, text, html };
  }

  /**
   * Manual trigger for overdue reminders (for testing)
   */
  async sendManualOverdueReminders(): Promise<{ sent: number; errors: number }> {
    console.log('Manual trigger: Checking for overdue issues...');
    
    await this.checkAndSendOverdueReminders();
    
    return { sent: 0, errors: 0 }; // Would need to track actual counts
  }
}

export const emailReminderService = new EmailReminderService();