import { stableEmailService } from './stable-email-service';
import { MONITORED_USERS, HR_NOTIFICATIONS, EMAIL_CONFIG } from '../config/monitored-users';

export interface BulkEmailResult {
  success: boolean;
  totalSent: number;
  totalFailed: number;
  results: Array<{
    email: string;
    success: boolean;
    error?: string;
  }>;
}

export class BulkEmailService {
  
  /**
   * Send daily hours compliance alerts to all monitored users
   */
  async sendDailyComplianceAlerts(missingHoursData: Array<{
    email: string;
    name: string;
    missingDates: Array<{
      date: string;
      hoursLogged: number;
      missingHours: number;
    }>;
    totalMissingHours: number;
  }>): Promise<BulkEmailResult> {
    
    const results: Array<{ email: string; success: boolean; error?: string }> = [];
    let totalSent = 0;
    let totalFailed = 0;

    console.log(`Sending compliance alerts to ${missingHoursData.length} users`);

    for (const userData of missingHoursData) {
      try {
        const htmlContent = this.generateComplianceEmailHTML(userData);
        
        const emailResult = await stableEmailService.sendCustomEmail(
          userData.email,
          'Daily Hours Compliance Alert - Action Required',
          htmlContent
        );

        if (emailResult.success) {
          totalSent++;
          results.push({ email: userData.email, success: true });
          console.log(`✅ Compliance alert sent to ${userData.email}`);
        } else {
          totalFailed++;
          results.push({ 
            email: userData.email, 
            success: false, 
            error: emailResult.error || 'Unknown error'
          });
          console.error(`❌ Failed to send compliance alert to ${userData.email}: ${emailResult.error}`);
        }
      } catch (error) {
        totalFailed++;
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        results.push({ 
          email: userData.email, 
          success: false, 
          error: errorMessage
        });
        console.error(`❌ Error sending compliance alert to ${userData.email}:`, error);
      }
    }

    return {
      success: totalSent > 0,
      totalSent,
      totalFailed,
      results
    };
  }

  /**
   * Send task reminder emails to specific users
   */
  async sendTaskReminders(taskData: Array<{
    email: string;
    name: string;
    tasks: Array<{
      id: number;
      subject: string;
      project: string;
      dueDate: string;
      daysPastDue: number;
      priority: string;
    }>;
  }>): Promise<BulkEmailResult> {
    
    const results: Array<{ email: string; success: boolean; error?: string }> = [];
    let totalSent = 0;
    let totalFailed = 0;

    console.log(`Sending task reminders to ${taskData.length} users`);

    for (const userData of taskData) {
      try {
        const htmlContent = this.generateTaskReminderHTML(userData);
        
        const emailResult = await stableEmailService.sendCustomEmail(
          userData.email,
          `Task Reminders - ${userData.tasks.length} Overdue Task(s)`,
          htmlContent
        );

        if (emailResult.success) {
          totalSent++;
          results.push({ email: userData.email, success: true });
          console.log(`✅ Task reminder sent to ${userData.email}`);
        } else {
          totalFailed++;
          results.push({ 
            email: userData.email, 
            success: false, 
            error: emailResult.error || 'Unknown error'
          });
          console.error(`❌ Failed to send task reminder to ${userData.email}: ${emailResult.error}`);
        }
      } catch (error) {
        totalFailed++;
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        results.push({ 
          email: userData.email, 
          success: false, 
          error: errorMessage
        });
        console.error(`❌ Error sending task reminder to ${userData.email}:`, error);
      }
    }

    return {
      success: totalSent > 0,
      totalSent,
      totalFailed,
      results
    };
  }

  /**
   * Generate HTML content for compliance alert emails
   */
  private generateComplianceEmailHTML(userData: {
    email: string;
    name: string;
    missingDates: Array<{
      date: string;
      hoursLogged: number;
      missingHours: number;
    }>;
    totalMissingHours: number;
  }): string {
    
    const missingDatesRows = userData.missingDates.map(day => `
      <tr>
        <td>${day.date}</td>
        <td style="text-align: center;">${day.hoursLogged}h</td>
        <td style="text-align: center;" class="missing-hours">${day.missingHours}h</td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Hours Compliance Alert - Infiniti Software</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body { 
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            line-height: 1.6; 
            color: #1f2937; 
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            padding: 20px 0;
          }
          
          .email-container {
            max-width: 650px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          }
          
          .header {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%);
            padding: 40px 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          
          .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><defs><pattern id="grain" width="100" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="20" fill="url(%23grain)"/></svg>');
            opacity: 0.3;
          }
          
          .header-content {
            position: relative;
            z-index: 1;
          }
          
          .logo {
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin: 0 auto 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
          }
          
          .header h1 {
            color: #ffffff;
            font-size: 28px;
            font-weight: 700;
            margin: 0 0 8px 0;
            letter-spacing: -0.5px;
          }
          
          .header p {
            color: rgba(255, 255, 255, 0.9);
            font-size: 16px;
            font-weight: 400;
            margin: 0;
          }
          
          .content {
            padding: 40px 30px;
          }
          
          .greeting {
            font-size: 18px;
            color: #1f2937;
            margin: 0 0 24px 0;
            font-weight: 500;
          }
          
          .alert-box {
            background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
            border: 1px solid #fca5a5;
            border-radius: 12px;
            padding: 20px;
            margin: 24px 0;
            position: relative;
          }
          
          .alert-box::before {
            content: '⚠️';
            position: absolute;
            top: 20px;
            left: 20px;
            font-size: 20px;
          }
          
          .alert-content {
            margin-left: 32px;
          }
          
          .alert-title {
            font-size: 18px;
            font-weight: 600;
            color: #dc2626;
            margin: 0 0 8px 0;
          }
          
          .alert-text {
            color: #7f1d1d;
            font-size: 16px;
            line-height: 1.5;
            margin: 0;
          }
          
          .section-title {
            font-size: 20px;
            font-weight: 600;
            color: #1f2937;
            margin: 32px 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .hours-table {
            width: 100%;
            border-collapse: collapse;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            margin: 20px 0;
          }
          
          .hours-table th {
            background: #f8fafc;
            padding: 16px;
            text-align: left;
            font-weight: 600;
            color: #374151;
            border-bottom: 1px solid #e5e7eb;
          }
          
          .hours-table td {
            padding: 16px;
            border-bottom: 1px solid #e5e7eb;
            color: #6b7280;
          }
          
          .hours-table tbody tr:hover {
            background: #f9fafb;
          }
          
          .missing-hours {
            color: #dc2626;
            font-weight: 600;
          }
          
          .action-section {
            background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
            border: 1px solid #f59e0b;
            border-radius: 12px;
            padding: 24px;
            margin: 32px 0;
          }
          
          .action-title {
            font-size: 18px;
            font-weight: 600;
            color: #92400e;
            margin: 0 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .action-list {
            list-style: none;
            margin: 0;
            padding: 0;
          }
          
          .action-list li {
            color: #92400e;
            margin: 8px 0;
            padding-left: 24px;
            position: relative;
          }
          
          .action-list li::before {
            content: '✓';
            position: absolute;
            left: 0;
            color: #f59e0b;
            font-weight: bold;
          }
          
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            color: white;
            padding: 16px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            text-align: center;
            margin: 24px 0;
            box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
            transition: all 0.2s ease;
          }
          
          .cta-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 8px 15px -3px rgba(59, 130, 246, 0.4);
          }
          
          .footer {
            background: #f8fafc;
            padding: 24px 30px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
          }
          
          .footer-text {
            font-size: 14px;
            color: #6b7280;
            margin: 0 0 8px 0;
          }
          
          .timestamp {
            font-size: 12px;
            color: #9ca3af;
            margin: 0;
          }
          
          .company-info {
            margin-top: 16px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            font-size: 12px;
            color: #9ca3af;
          }
          
          @media (max-width: 600px) {
            .email-container { margin: 0 10px; }
            .content, .header { padding: 30px 20px; }
            .hours-table th, .hours-table td { padding: 12px 8px; font-size: 14px; }
            .cta-button { display: block; width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <div class="header-content">
              <div class="logo">⏱️</div>
              <h1>Hours Compliance Alert</h1>
              <p>Infiniti Software - Time Management</p>
            </div>
          </div>
          
          <div class="content">
            <p class="greeting">Hello ${userData.name},</p>
            
            <div class="alert-box">
              <div class="alert-content">
                <h3 class="alert-title">Missing Work Hours Detected</h3>
                <p class="alert-text">
                  Our automated monitoring system has detected that you have <strong>${userData.totalMissingHours} missing work hours</strong> over the past few days. 
                  Please ensure your time tracking is complete and accurate.
                </p>
              </div>
            </div>
            
            <h2 class="section-title">📊 Missing Hours Breakdown</h2>
            <table class="hours-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th style="text-align: center;">Hours Logged</th>
                  <th style="text-align: center;">Missing Hours</th>
                </tr>
              </thead>
              <tbody>
                ${missingDatesRows}
              </tbody>
            </table>
            
            <div class="action-section">
              <h3 class="action-title">🎯 Required Actions</h3>
              <ul class="action-list">
                <li>Log your missing work hours in Redmine immediately</li>
                <li>Ensure you log exactly <strong>8 hours per working day</strong></li>
                <li>Update time entries with accurate project allocations</li>
                <li>Contact your supervisor if you have any questions</li>
              </ul>
            </div>
            
            <div style="text-align: center;">
              <a href="https://pmt.infinitisoftware.net" class="cta-button">
                🚀 Access Redmine Time Tracking
              </a>
            </div>
          </div>
          
          <div class="footer">
            <p class="footer-text">
              This is an automated message from Infiniti Software time tracking compliance system.
            </p>
            <p class="timestamp">Sent: ${new Date().toLocaleString()}</p>
            <div class="company-info">
              <p>© 2025 Infiniti Software. All rights reserved.</p>
              <p>Regular monitoring ensures accurate project billing and resource allocation.</p>
              <p>If you believe this alert was sent in error, contact HR at <a href="mailto:hr@infinitisoftware.com" style="color: #3b82f6;">hr@infinitisoftware.com</a></p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate HTML content for task reminder emails
   */
  private generateTaskReminderHTML(userData: {
    email: string;
    name: string;
    tasks: Array<{
      id: number;
      subject: string;
      project: string;
      dueDate: string;
      daysPastDue: number;
      priority: string;
    }>;
  }): string {
    
    const taskRows = userData.tasks.map(task => `
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <td style="padding: 12px; border-right: 1px solid #e5e7eb;">${task.subject}</td>
        <td style="padding: 12px; border-right: 1px solid #e5e7eb;">${task.project}</td>
        <td style="padding: 12px; border-right: 1px solid #e5e7eb;">${task.dueDate}</td>
        <td style="padding: 12px; color: #dc2626;">${task.daysPastDue} days</td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Task Reminder - Infiniti Software</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body { 
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            line-height: 1.6; 
            color: #1f2937; 
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            padding: 20px 0;
          }
          
          .email-container {
            max-width: 650px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          }
          
          .header {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 50%, #b91c1c 100%);
            padding: 40px 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          
          .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><defs><pattern id="grain" width="100" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="20" fill="url(%23grain)"/></svg>');
            opacity: 0.3;
          }
          
          .header-content {
            position: relative;
            z-index: 1;
          }
          
          .logo {
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin: 0 auto 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
          }
          
          .header h1 {
            color: #ffffff;
            font-size: 28px;
            font-weight: 700;
            margin: 0 0 8px 0;
            letter-spacing: -0.5px;
          }
          
          .header p {
            color: rgba(255, 255, 255, 0.9);
            font-size: 16px;
            font-weight: 400;
            margin: 0;
          }
          
          .content {
            padding: 40px 30px;
          }
          
          .greeting {
            font-size: 18px;
            color: #1f2937;
            margin: 0 0 24px 0;
            font-weight: 500;
          }
          
          .alert-box {
            background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
            border: 1px solid #fca5a5;
            border-radius: 12px;
            padding: 20px;
            margin: 24px 0;
            position: relative;
          }
          
          .alert-box::before {
            content: '⚠️';
            position: absolute;
            top: 20px;
            left: 20px;
            font-size: 20px;
          }
          
          .alert-content {
            margin-left: 32px;
          }
          
          .alert-title {
            font-size: 18px;
            font-weight: 600;
            color: #dc2626;
            margin: 0 0 8px 0;
          }
          
          .alert-text {
            color: #7f1d1d;
            font-size: 16px;
            line-height: 1.5;
            margin: 0;
          }
          
          .tasks-section {
            margin: 32px 0;
          }
          
          .section-title {
            font-size: 20px;
            font-weight: 600;
            color: #1f2937;
            margin: 0 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .task-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            margin: 12px 0;
            transition: all 0.2s ease;
          }
          
          .task-card:hover {
            border-color: #cbd5e1;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          }
          
          .task-title {
            font-weight: 600;
            color: #1f2937;
            font-size: 16px;
            margin: 0 0 8px 0;
          }
          
          .task-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 16px;
            font-size: 14px;
            color: #6b7280;
            align-items: center;
          }
          
          .overdue-badge {
            background: #dc2626;
            color: white;
            padding: 4px 8px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 500;
            white-space: nowrap;
          }
          
          .action-section {
            background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
            border: 1px solid #f59e0b;
            border-radius: 12px;
            padding: 24px;
            margin: 32px 0;
          }
          
          .action-title {
            font-size: 18px;
            font-weight: 600;
            color: #92400e;
            margin: 0 0 16px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .action-list {
            list-style: none;
            margin: 0;
            padding: 0;
          }
          
          .action-list li {
            color: #92400e;
            margin: 8px 0;
            padding-left: 24px;
            position: relative;
          }
          
          .action-list li::before {
            content: '✓';
            position: absolute;
            left: 0;
            color: #f59e0b;
            font-weight: bold;
          }
          
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            color: white;
            padding: 16px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            text-align: center;
            margin: 24px 0;
            box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
            transition: all 0.2s ease;
          }
          
          .cta-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 8px 15px -3px rgba(59, 130, 246, 0.4);
          }
          
          .footer {
            background: #f8fafc;
            padding: 24px 30px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
          }
          
          .footer-text {
            font-size: 14px;
            color: #6b7280;
            margin: 0 0 8px 0;
          }
          
          .timestamp {
            font-size: 12px;
            color: #9ca3af;
            margin: 0;
          }
          
          .company-info {
            margin-top: 16px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            font-size: 12px;
            color: #9ca3af;
          }
          
          @media (max-width: 600px) {
            .email-container { margin: 0 10px; }
            .content, .header { padding: 30px 20px; }
            .task-meta { flex-direction: column; gap: 8px; align-items: flex-start; }
            .cta-button { display: block; width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <div class="header-content">
              <div class="logo">📋</div>
              <h1>Task Reminder</h1>
              <p>Infiniti Software - Project Management</p>
            </div>
          </div>
          
          <div class="content">
            <p class="greeting">Hello ${userData.name},</p>
            
            <div class="alert-box">
              <div class="alert-content">
                <h3 class="alert-title">Overdue Tasks Detected</h3>
                <p class="alert-text">
                  You have <strong>${userData.tasks.length} overdue task(s)</strong> that require immediate attention. 
                  Please review and update these tasks to keep your projects on track.
                </p>
              </div>
            </div>
            
            <div class="tasks-section">
              <h2 class="section-title">📅 Your Overdue Tasks</h2>
              ${userData.tasks.map(task => `
                <div class="task-card">
                  <div class="task-title">${task.subject}</div>
                  <div class="task-meta">
                    <span><strong>Project:</strong> ${task.project}</span>
                    <span><strong>Due:</strong> ${task.dueDate}</span>
                    <span class="overdue-badge">${task.daysPastDue} days overdue</span>
                  </div>
                </div>
              `).join('')}
            </div>
            
            <div class="action-section">
              <h3 class="action-title">🎯 Required Actions</h3>
              <ul class="action-list">
                <li>Update task status and progress immediately</li>
                <li>Add comments explaining any delays or blockers</li>
                <li>Contact your project manager if you need assistance</li>
                <li>Escalate blocking issues to avoid further delays</li>
              </ul>
            </div>
            
            <div style="text-align: center;">
              <a href="https://pmt.infinitisoftware.net" class="cta-button">
                🚀 Open Redmine System
              </a>
            </div>
          </div>
          
          <div class="footer">
            <p class="footer-text">
              This is an automated reminder from Infiniti Software Task Management System.
            </p>
            <p class="timestamp">Sent: ${new Date().toLocaleString()}</p>
            <div class="company-info">
              <p>© 2025 Infiniti Software. All rights reserved.</p>
              <p>Please do not reply to this automated email.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Get list of monitored users
   */
  getMonitoredUsers() {
    return MONITORED_USERS.filter(user => user.active);
  }

  /**
   * Send test email to verify system functionality
   */
  async sendTestEmail(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const testData = {
        email,
        name: 'Test User',
        missingDates: [
          { date: '2025-07-28', hoursLogged: 4, missingHours: 4 },
          { date: '2025-07-29', hoursLogged: 6, missingHours: 2 }
        ],
        totalMissingHours: 6
      };

      const htmlContent = this.generateComplianceEmailHTML(testData);
      
      const result = await stableEmailService.sendCustomEmail(
        email,
        'Test Email - Daily Hours Compliance System',
        htmlContent
      );

      return {
        success: result.success,
        message: result.success ? 'Test email sent successfully' : (result.error || 'Failed to send test email')
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}

// Export singleton instance
export const bulkEmailService = new BulkEmailService();