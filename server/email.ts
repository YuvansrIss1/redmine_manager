// Custom SMTP service with manual configuration
import { customSMTPService } from './custom-smtp-service';

export const sendEmail = async (to: string, subject: string, html: string): Promise<boolean> => {
  const result = await customSMTPService.sendEmail(to, subject, html);
  return result.success;
};

export const testEmailConnection = async (): Promise<boolean> => {
  const result = await customSMTPService.testConnection();
  return result.success;
};

export const isEmailConfigured = (): boolean => {
  return customSMTPService.isConfigured();
};

// Create instance for backward compatibility
const emailService = customSMTPService;

// Legacy EmailService class for backward compatibility
export class EmailService {
  async sendPasswordResetOTP(email: string, otp: string, fullName: string): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .otp { font-size: 32px; font-weight: bold; color: #2563eb; text-align: center; background: #f0f9ff; padding: 20px; border-radius: 8px; letter-spacing: 4px; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="color: #1f2937; margin: 0;">Password Reset Request</h1>
          </div>
          
          <p>Hello ${fullName},</p>
          
          <p>We received a request to reset your password for the Time Tracking Dashboard. Use the following 6-digit code to reset your password:</p>
          
          <div class="otp">${otp}</div>
          
          <p><strong>Important:</strong></p>
          <ul>
            <li>This code expires in 15 minutes</li>
            <li>Do not share this code with anyone</li>
            <li>If you didn't request this reset, please ignore this email</li>
          </ul>
          
          <div class="footer">
            <p>This is an automated message from Infiniti Software<br>
            Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
    
    const result = await emailService.sendEmail(email, 'Password Reset - Time Tracking Dashboard', html);
    return result.success;
  }

  async sendWelcomeEmail(email: string, fullName: string, temporaryPassword: string, assignedByName: string): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Time Tracking Dashboard</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .credentials { background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .password { font-family: monospace; font-size: 18px; font-weight: bold; color: #dc2626; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="color: #1f2937; margin: 0;">Welcome to Time Tracking Dashboard</h1>
          </div>
          
          <p>Hello ${fullName},</p>
          
          <p>You have been granted access to the Time Tracking Dashboard by ${assignedByName}. Here are your login credentials:</p>
          
          <div class="credentials">
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Temporary Password:</strong> <span class="password">${temporaryPassword}</span></p>
          </div>
          
          <p><strong>Next Steps:</strong></p>
          <ol>
            <li>Log in using the credentials above</li>
            <li>Change your password immediately after your first login</li>
            <li>Keep your credentials secure</li>
          </ol>
          
          <div class="footer">
            <p>This is an automated message from Infiniti Software<br>
            Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
    
    const result = await emailService.sendEmail(email, 'Welcome to Time Tracking Dashboard', html);
    return result.success;
  }

  async sendTestEmail(email: string, fromName: string = 'System Administrator'): Promise<boolean> {
    const config = emailService.isConfigured();
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SMTP Test Email</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .success { background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="color: #1f2937; margin: 0;">SMTP Configuration Test</h1>
          </div>
          
          <div class="success">
            <strong>✅ SMTP Configuration Successful!</strong>
          </div>
          
          <p>Hello,</p>
          
          <p>This is a test email to confirm that the SMTP email configuration is working correctly for the Time Tracking Dashboard.</p>
          
          <p><strong>Test Information:</strong></p>
          <ul>
            <li><strong>Test Date:</strong> ${new Date().toLocaleString()}</li>
            <li><strong>Sent By:</strong> ${fromName}</li>
            <li><strong>Recipient:</strong> ${email}</li>
          </ul>
          
          <p>If you received this email, the SMTP configuration is working properly and you can send notifications through the system.</p>
          
          <div class="footer">
            <p>This is an automated test message from Infiniti Software<br>
            Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
    
    const result = await emailService.sendEmail(email, 'SMTP Test - Time Tracking Dashboard', html);
    return result.success;
  }

  async sendTaskReminder(
    employeeEmail: string, 
    employeeName: string, 
    issueId: number, 
    issueSubject: string, 
    projectName: string, 
    dueDate: Date | null, 
    priority: string | null,
    adminName: string
  ): Promise<boolean> {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const taskDueDate = dueDate ? new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate()) : null;
    
    let isOverdue = false;
    let dueDateStr = 'Not specified';
    
    if (dueDate && taskDueDate) {
      if (taskDueDate.getTime() === today.getTime()) {
        dueDateStr = 'Today';
        isOverdue = false;
      } else if (taskDueDate < today) {
        dueDateStr = dueDate.toLocaleDateString();
        isOverdue = true;
      } else {
        dueDateStr = dueDate.toLocaleDateString();
        isOverdue = false;
      }
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Task Reminder</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; background: ${isOverdue ? '#dc2626' : '#2563eb'}; color: white; padding: 20px; border-radius: 8px; }
          .task-details { background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${isOverdue ? '#dc2626' : '#2563eb'}; }
          .priority-high { color: #dc2626; font-weight: bold; }
          .priority-normal { color: #059669; font-weight: bold; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">${isOverdue ? '⚠️ OVERDUE TASK REMINDER' : '📋 Task Reminder'}</h1>
          </div>
          
          <p>Hello ${employeeName},</p>
          
          <p>This is a reminder about the following task assigned to you:</p>
          
          <div class="task-details">
            <p><strong>Issue ID:</strong> #${issueId}</p>
            <p><strong>Subject:</strong> ${issueSubject}</p>
            <p><strong>Project:</strong> ${projectName}</p>
            <p><strong>Due Date:</strong> ${dueDateStr}</p>
            <p><strong>Priority:</strong> <span class="${priority?.toLowerCase() === 'high' ? 'priority-high' : 'priority-normal'}">${priority?.toUpperCase() || 'NORMAL'}</span></p>
          </div>
          
          ${isOverdue ? '<p style="color: #dc2626; font-weight: bold; background: #fef2f2; padding: 15px; border-radius: 8px;">⚠️ This task is overdue and requires immediate attention!</p>' : ''}
          
          <p><strong>Next Steps:</strong></p>
          <ul>
            <li>Log into the Redmine system to view full task details</li>
            <li>Update the task progress and status</li>
            <li>Contact your project manager if you need assistance</li>
            <li>Prioritize this task in your daily workflow</li>
          </ul>
          
          <div class="footer">
            <p>This reminder was sent by ${adminName}<br>
            Infiniti Software - Task Management System<br>
            Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
    
    const subject = `${isOverdue ? '⚠️ OVERDUE' : '📋'} Task Reminder: ${issueSubject}`;
    return await sendEmail(employeeEmail, subject, html);
  }
}

// Export the legacy instance for backward compatibility
export const legacyEmailService = new EmailService();