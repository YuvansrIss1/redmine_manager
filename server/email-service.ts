import nodemailer from 'nodemailer';

export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  password: string;
  fromAddress: string;
}

export class EmailService {
  private transporters: { name: string; transporter: nodemailer.Transporter; config: EmailConfig }[] = [];
  private transporter: nodemailer.Transporter | null = null;
  private config: EmailConfig | null = null;

  constructor() {
    this.initializeFromEnv();
  }

  private initializeFromEnv(): void {
    if (this.isConfiguredInEnv()) {
      this.config = {
        host: process.env.SMTP_HOST!,
        port: parseInt(process.env.SMTP_PORT!),
        secure: process.env.SMTP_SECURE === 'true',
        username: process.env.SMTP_USER!,
        password: process.env.SMTP_PASSWORD!,
        fromAddress: process.env.SMTP_FROM!
      };
      this.createTransporter();
    }
  }

  private isConfiguredInEnv(): boolean {
    return !!(
      process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASSWORD &&
      process.env.SMTP_FROM &&
      process.env.SMTP_SECURE !== undefined
    );
  }

  private createTransporter(): void {
    if (!this.config) {
      throw new Error('Email configuration not provided');
    }

    this.transporter = nodemailer.createTransport({
      host: this.config.host,
      port: this.config.port,
      secure: this.config.secure,
      requireTLS: true, // Force TLS for AWS SES
      auth: {
        user: this.config.username,
        pass: this.config.password
      },
      tls: {
        ciphers: 'SSLv3'
      }
    });

    console.log('Email transporter created successfully');
  }

  public configure(config: EmailConfig): void {
    this.config = config;
    this.createTransporter();
    console.log(`Email service configured with host: ${config.host}:${config.port}`);
  }

  public isConfigured(): boolean {
    return !!(this.config && this.transporter);
  }

  public async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
    if (!this.isConfigured()) {
      console.error('Email service not configured');
      return false;
    }

    try {
      const mailOptions = {
        from: `"System Notifications" <${this.config!.fromAddress}>`,
        to,
        subject,
        html
      };

      const result = await this.transporter!.sendMail(mailOptions);
      console.log(`Email sent successfully to ${to}. Message ID: ${result.messageId}`);
      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }

  public async testConnection(): Promise<boolean> {
    if (!this.isConfigured()) {
      console.error('Email service not configured for testing');
      return false;
    }

    try {
      await this.transporter!.verify();
      console.log('SMTP connection test successful');
      return true;
    } catch (error) {
      console.error('SMTP connection test failed:', error);
      return false;
    }
  }

  public getConfiguration(): EmailConfig | null {
    return this.config;
  }
}

// Export singleton instance
export const emailService = new EmailService();