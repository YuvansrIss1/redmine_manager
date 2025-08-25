import nodemailer from 'nodemailer';

interface EmailProvider {
  name: string;
  transporter: nodemailer.Transporter;
  fromAddress: string;
}

export class MultiEmailService {
  private providers: EmailProvider[] = [];

  constructor() {
    this.initializeProviders();
  }

  private initializeProviders(): void {
    // 1. Try Gmail if configured
    if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
      this.addGmailProvider();
    }

    // 2. Try SendGrid if configured
    if (process.env.SENDGRID_API_KEY) {
      this.addSendGridProvider();
    }

    // 3. Try AWS SES (will likely fail due to pause)
    if (process.env.CUSTOM_SMTP_USERNAME && process.env.CUSTOM_SMTP_PASSWORD) {
      this.addAWSProvider();
    }

    console.log(`Multi-email service initialized with ${this.providers.length} providers`);
  }

  private addGmailProvider(): void {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER!,
          pass: process.env.GMAIL_APP_PASSWORD!
        }
      });

      this.providers.push({
        name: 'Gmail',
        transporter,
        fromAddress: process.env.GMAIL_USER!
      });
      console.log('✓ Gmail provider added');
    } catch (error) {
      console.warn('✗ Gmail provider failed:', error);
    }
  }

  private addSendGridProvider(): void {
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: {
          user: 'apikey',
          pass: process.env.SENDGRID_API_KEY!
        }
      });

      this.providers.push({
        name: 'SendGrid',
        transporter,
        fromAddress: 'noreply-test@infinitisoftware.net'
      });
      console.log('✓ SendGrid provider added');
    } catch (error) {
      console.warn('✗ SendGrid provider failed:', error);
    }
  }

  private addAWSProvider(): void {
    try {
      const transporter = nodemailer.createTransport({
        host: 'email-smtp.ap-south-1.amazonaws.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.CUSTOM_SMTP_USERNAME!,
          pass: process.env.CUSTOM_SMTP_PASSWORD!
        }
      });

      this.providers.push({
        name: 'AWS SES',
        transporter,
        fromAddress: 'noreply-test@infinitisoftware.net'
      });
      console.log('✓ AWS SES provider added (may be paused)');
    } catch (error) {
      console.warn('✗ AWS SES provider failed:', error);
    }
  }

  public async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
    if (this.providers.length === 0) {
      console.error('No email providers configured');
      return false;
    }

    // Try each provider until one succeeds
    for (const provider of this.providers) {
      try {
        console.log(`Attempting to send email via ${provider.name}...`);
        
        const mailOptions = {
          from: `"System Notifications" <${provider.fromAddress}>`,
          to,
          subject,
          html
        };

        const result = await provider.transporter.sendMail(mailOptions);
        console.log(`✓ Email sent successfully via ${provider.name}. Message ID: ${result.messageId}`);
        return true;
      } catch (error) {
        console.warn(`✗ ${provider.name} failed:`, (error as Error).message);
        continue;
      }
    }

    console.error('All email providers failed');
    return false;
  }

  public isConfigured(): boolean {
    return this.providers.length > 0;
  }

  public getAvailableProviders(): string[] {
    return this.providers.map(p => p.name);
  }

  // Legacy compatibility methods
  public configure(config: any): void {
    // This method exists for compatibility but multi-provider handles configuration automatically
    console.log('Multi-provider email service auto-configures from environment variables');
  }

  public async testConnection(): Promise<boolean> {
    if (this.providers.length === 0) return false;
    
    // Test the first available provider
    try {
      await this.providers[0].transporter.verify();
      console.log(`Connection test passed for ${this.providers[0].name}`);
      return true;
    } catch (error) {
      console.warn(`Connection test failed for ${this.providers[0].name}:`, error);
      return false;
    }
  }
}

// Create singleton instance
export const multiEmailService = new MultiEmailService();