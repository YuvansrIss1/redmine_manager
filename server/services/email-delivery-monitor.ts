import { stableEmailService } from './stable-email-service';

export interface DeliveryTestResult {
  success: boolean;
  messageId?: string;
  timestamp: string;
  recipient: string;
  deliveryStatus: 'sent' | 'failed' | 'unknown';
  recommendations: string[];
}

export class EmailDeliveryMonitor {
  
  /**
   * Test email delivery to multiple email providers
   */
  async testDeliveryToProviders(testEmails: string[]): Promise<DeliveryTestResult[]> {
    const results: DeliveryTestResult[] = [];
    
    for (const email of testEmails) {
      try {
        const testSubject = `Email Delivery Test - ${new Date().toISOString()}`;
        const testContent = `
          <html>
          <body style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Email Delivery Test</h2>
            <p>This is a test email to verify delivery to ${email}</p>
            <p>If you receive this email, please confirm receipt.</p>
            <p>Sent at: ${new Date().toLocaleString()}</p>
            
            <div style="background: #f0f0f0; padding: 15px; margin: 20px 0; border-radius: 5px;">
              <h3>Instructions:</h3>
              <ol>
                <li>Check if this email arrived in your Inbox</li>
                <li>Check your Spam/Junk folder if not in Inbox</li>
                <li>Add the sender to your contacts/safe senders</li>
                <li>Reply to confirm receipt</li>
              </ol>
            </div>
            
            <p style="font-size: 12px; color: #666;">
              Sent from Infiniti Software Analytics Dashboard
            </p>
          </body>
          </html>
        `;

        const result = await stableEmailService.sendCustomEmail(
          email,
          testSubject,
          testContent
        );

        const recommendations = this.generateRecommendations(email, result.success);

        results.push({
          success: result.success,
          messageId: (result as any).messageId || 'unknown',
          timestamp: new Date().toISOString(),
          recipient: email,
          deliveryStatus: result.success ? 'sent' : 'failed',
          recommendations
        });

        // Add delay between sends to avoid rate limiting
        await this.delay(2000);
        
      } catch (error) {
        results.push({
          success: false,
          timestamp: new Date().toISOString(),
          recipient: email,
          deliveryStatus: 'failed',
          recommendations: [
            'Technical error occurred during sending',
            'Check server logs for detailed error information',
            'Verify email address format is correct'
          ]
        });
      }
    }

    return results;
  }

  /**
   * Generate delivery recommendations based on email provider and result
   */
  private generateRecommendations(email: string, success: boolean): string[] {
    const recommendations: string[] = [];
    
    const domain = email.split('@')[1]?.toLowerCase();
    
    if (!success) {
      recommendations.push('Email sending failed - check SMTP configuration');
      recommendations.push('Verify recipient email address is correct');
      return recommendations;
    }

    // Provider-specific recommendations
    switch (domain) {
      case 'gmail.com':
        recommendations.push('Check Gmail Spam folder if not in Inbox');
        recommendations.push('Add sender to Gmail contacts to ensure delivery');
        recommendations.push('Check Gmail "All Mail" folder');
        break;
        
      case 'outlook.com':
      case 'hotmail.com':
      case 'live.com':
        recommendations.push('Check Outlook Junk Email folder');
        recommendations.push('Add sender to Outlook Safe Senders list');
        recommendations.push('Check Outlook Focused/Other inbox tabs');
        break;
        
      case 'yahoo.com':
        recommendations.push('Check Yahoo Spam folder');
        recommendations.push('Add sender to Yahoo contacts');
        break;
        
      default:
        if (domain?.includes('infinitisoftware.net')) {
          recommendations.push('Check corporate email spam filters');
          recommendations.push('Contact IT to whitelist sender domain');
          recommendations.push('Check company email quarantine system');
        } else {
          recommendations.push('Check spam/junk folder for your email provider');
          recommendations.push('Add sender to contacts/safe senders list');
          recommendations.push('Contact your email administrator if corporate email');
        }
    }

    recommendations.push('Wait 5-10 minutes for email delivery');
    recommendations.push('Check if email appears in "All Mail" or similar folder');
    
    return recommendations;
  }

  /**
   * Send improved compliance alert with better deliverability
   */
  async sendImprovedComplianceAlert(email: string, missingHours: number): Promise<DeliveryTestResult> {
    const subject = `Work Hours Update Needed - ${missingHours}h Missing`;
    
    const content = `
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Work Hours Update</title>
      </head>
      <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
        <div style="background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2c3e50; margin: 0;">Infiniti Software</h1>
            <p style="color: #7f8c8d; margin: 5px 0;">Time Tracking System</p>
          </div>
          
          <h2 style="color: #e74c3c; margin-top: 0;">Work Hours Update Required</h2>
          
          <p>Hello,</p>
          
          <p>Our system shows you have <strong>${missingHours} hours</strong> that need to be logged in Redmine.</p>
          
          <div style="background: #ecf0f1; padding: 20px; border-radius: 6px; margin: 20px 0;">
            <h3 style="color: #2c3e50; margin-top: 0;">What you need to do:</h3>
            <ul style="color: #34495e;">
              <li>Log your missing work hours in Redmine</li>
              <li>Ensure you track 8 hours per working day</li>
              <li>Update your time entries as soon as possible</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://pmt.infinitisoftware.net" 
               style="background: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
              Open Redmine Time Tracking
            </a>
          </div>
          
          <hr style="border: none; border-top: 1px solid #ecf0f1; margin: 30px 0;">
          
          <p style="font-size: 14px; color: #7f8c8d; text-align: center;">
            This email was sent by the Infiniti Software time tracking system.<br>
            If you have questions, contact HR at hr@infinitisoftware.com
          </p>
          
        </div>
      </body>
      </html>
    `;

    try {
      const result = await stableEmailService.sendCustomEmail(email, subject, content);
      
      return {
        success: result.success,
        messageId: (result as any).messageId || 'unknown',
        timestamp: new Date().toISOString(),
        recipient: email,
        deliveryStatus: result.success ? 'sent' : 'failed',
        recommendations: this.generateRecommendations(email, result.success)
      };
    } catch (error) {
      return {
        success: false,
        timestamp: new Date().toISOString(),
        recipient: email,
        deliveryStatus: 'failed',
        recommendations: ['Technical error occurred', 'Check server logs for details']
      };
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const emailDeliveryMonitor = new EmailDeliveryMonitor();