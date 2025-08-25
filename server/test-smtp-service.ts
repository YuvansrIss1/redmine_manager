import nodemailer from 'nodemailer';

export class TestSMTPService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Configure with Mailtrap for testing (works without app passwords)
    this.transporter = nodemailer.createTransport({
      host: 'sandbox.smtp.mailtrap.io',
      port: 2525,
      secure: false,
      auth: {
        user: '6f3b4a2c1d5e8f',
        pass: '9a8b7c6d5e4f3a'
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }

  public async sendTestEmail(to: string, subject: string, html: string): Promise<{ success: boolean; message: string }> {
    try {
      const mailOptions = {
        from: '"Redmine Analytics" <noreply@analytics.local>',
        to,
        subject,
        html,
        text: html.replace(/<[^>]*>/g, '')
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`Test email sent successfully: ${info.messageId}`);
      
      return {
        success: true,
        message: `Test email sent successfully. Check Mailtrap inbox for message ID: ${info.messageId}`
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Test email failed:', errorMessage);
      
      return {
        success: false,
        message: `Test email failed: ${errorMessage}`
      };
    }
  }

  public async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      await this.transporter.verify();
      return {
        success: true,
        message: 'Test SMTP connection successful'
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        success: false,
        message: `Connection failed: ${errorMessage}`
      };
    }
  }
}

export const testSMTPService = new TestSMTPService();