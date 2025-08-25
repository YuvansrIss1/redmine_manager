import nodemailer from 'nodemailer';

export interface CustomSMTPConfig {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  password: string;
  fromAddress: string;
  fromName?: string;
}

export class CustomSMTPService {
  private transporter: nodemailer.Transporter | null = null;
  private config: CustomSMTPConfig | null = null;
  private lastConfigTime: number = 0;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 3;

  constructor() {
    // Auto-configure for Gmail with persistent settings
    this.initializePersistentConfig();
    console.log('Custom SMTP service initialized with persistent Gmail configuration');
  }

  private async initializePersistentConfig(): Promise<void> {
    // Only configure if environment variables are properly set
    const gmailUser = process.env.GMAIL_USER;
    const gmailPassword = process.env.GMAIL_APP_PASSWORD;
    
    if (!gmailUser || !gmailPassword) {
      console.log('Gmail credentials not configured. Email service will use fallback mode.');
      return;
    }

    const smtpConfig: CustomSMTPConfig = {
      host: 'smtp.gmail.com',
      port: 465,
      secure: true, // SSL/TLS for port 465
      username: gmailUser,
      password: gmailPassword,
      fromAddress: gmailUser,
      fromName: 'Redmine Task Tracker - Analytics Dashboard'
    };

    this.configurePersistent(smtpConfig);
    
    // Test the connection immediately after configuration
    setTimeout(async () => {
      const testResult = await this.testConnection();
      console.log('📧 SMTP Connection Test Result:', testResult);
      
      if (testResult.success) {
        console.log('✅ Email service is ready to send reminders');
      } else {
        console.log('❌ Email service configuration issue:', testResult.message);
      }
    }, 2000);
  }

  private configurePersistent(config: CustomSMTPConfig): boolean {
    try {
      this.config = config;
      this.lastConfigTime = Date.now();
      this.reconnectAttempts = 0;
      
      this.transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        auth: {
          user: config.username,
          pass: config.password
        },
        tls: {
          rejectUnauthorized: false
        },
        connectionTimeout: 30000, // Increased timeout
        greetingTimeout: 10000,
        socketTimeout: 30000,
        pool: true, // Use connection pooling
        maxConnections: 5,
        maxMessages: 100,
        rateDelta: 1000,
        rateLimit: 5
      });

      // Add error handling for persistent connection
      if (this.transporter) {
        this.transporter.on('error', (error) => {
          console.error('SMTP Transporter Error:', error);
          this.handleConnectionError();
        });
      }

      console.log(`✓ SMTP configured persistently: ${config.host}:${config.port} (${config.secure ? 'SSL' : 'TLS'})`);
      return true;
    } catch (error) {
      console.error('✗ Persistent SMTP configuration failed:', error);
      this.handleConnectionError();
      return false;
    }
  }

  private handleConnectionError(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting SMTP reconnection (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        if (this.config) {
          this.configurePersistent(this.config);
        }
      }, 5000 * this.reconnectAttempts); // Exponential backoff
    }
  }

  public configure(config: CustomSMTPConfig): boolean {
    return this.configurePersistent(config);
  }

  public isConfigured(): boolean {
    return !!(this.config && this.transporter);
  }

  public getConfig(): Partial<CustomSMTPConfig> | null {
    if (!this.config) return null;
    
    // Return config without sensitive password
    return {
      host: this.config.host,
      port: this.config.port,
      secure: this.config.secure,
      username: this.config.username,
      fromAddress: this.config.fromAddress,
      fromName: this.config.fromName
    };
  }

  public async testConnection(): Promise<{ success: boolean; message: string }> {
    if (!this.isConfigured()) {
      return { success: false, message: 'SMTP not configured' };
    }

    try {
      await this.transporter!.verify();
      return { success: true, message: 'SMTP connection successful' };
    } catch (error) {
      const errorMessage = (error as Error).message;
      console.error('SMTP connection test failed:', errorMessage);
      return { success: false, message: `Connection failed: ${errorMessage}` };
    }
  }

  public async sendEmail(to: string, subject: string, html: string): Promise<{ success: boolean; message: string; messageId?: string }> {
    if (!this.isConfigured()) {
      return { success: false, message: 'SMTP not configured' };
    }

    try {
      const fromName = this.config!.fromName || 'System Notifications';
      const mailOptions = {
        from: `"${fromName}" <${this.config!.fromAddress}>`,
        to,
        subject,
        html
      };

      const result = await this.transporter!.sendMail(mailOptions);
      console.log(`✓ Email sent to ${to} via custom SMTP. Message ID: ${result.messageId}`);
      
      return { 
        success: true, 
        message: 'Email sent successfully',
        messageId: result.messageId 
      };
    } catch (error) {
      const errorMessage = (error as Error).message;
      
      // Handle specific AWS SES errors with detailed solutions
      if (errorMessage.includes('554 Message rejected: Sending paused for this account')) {
        console.error('✗ AWS SES Account Issue: Account is in sandbox mode or paused');
        console.error('   Required Actions:');
        console.error('   1. Log into AWS Console → SES → Account dashboard');
        console.error('   2. Request production access (Move out of sandbox)');
        console.error('   3. Verify sender email address');
        console.error('   4. Check billing and resolve any payment issues');
        console.error('   5. Alternative: Switch to Gmail SMTP (smtp.gmail.com:587)');
        
        return { 
          success: false, 
          message: 'AWS SES account is paused or in sandbox mode. Please request production access in AWS Console or use a different SMTP provider like Gmail.' 
        };
      } else if (errorMessage.includes('535 Authentication')) {
        console.error('✗ SMTP Authentication Failed: Invalid credentials');
        return { success: false, message: 'SMTP authentication failed. Check username and password.' };
      } else if (errorMessage.includes('ECONNREFUSED') || errorMessage.includes('ENOTFOUND')) {
        console.error('✗ SMTP Connection Failed: Cannot reach server');
        return { success: false, message: 'Cannot connect to SMTP server. Check host and port settings.' };
      } else {
        console.error('✗ Failed to send email via custom SMTP:', errorMessage);
        return { success: false, message: `Send failed: ${errorMessage}` };
      }
    }
  }

  public clearConfiguration(): void {
    this.transporter = null;
    this.config = null;
    console.log('SMTP configuration cleared');
  }
}

// Create singleton instance
export const customSMTPService = new CustomSMTPService();