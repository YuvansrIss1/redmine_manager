# Unified Email Service Configuration

The application now uses a unified email service that automatically tries multiple providers for maximum reliability. This service is configured as the default mail server for all outgoing emails.

## Email Service Features

### Multi-Provider Support
- **SendGrid** (Primary) - Professional email delivery service
- **Gmail SMTP** (Fallback) - Personal Gmail account integration  
- **Outlook SMTP** (Fallback) - Microsoft email service
- **Console Logging** (Development) - Fallback for testing

### Automatic Failover
The service tries providers in order of reliability:
1. SendGrid (if configured)
2. Gmail SMTP (if configured)
3. Outlook SMTP (if configured)
4. Console logging (development mode)

### Email Types Supported
- Password reset OTP codes
- Welcome emails for new users
- Task reminder notifications
- Overdue task alerts
- Test emails for configuration verification

## Configuration Options

### 1. SendGrid (Recommended for Production)

**Environment Variables:**
```bash
SENDGRID_API_KEY=your_sendgrid_api_key_here
FROM_EMAIL=noreply@yourcompany.com
```

**Setup Steps:**
1. Create account at [SendGrid](https://sendgrid.com/)
2. Verify your sender domain
3. Generate API key in Settings → API Keys
4. Set environment variables
5. Restart application

**Benefits:**
- High deliverability rates
- Detailed analytics
- No daily sending limits
- Professional appearance

### 2. Gmail SMTP (Easy Setup)

**Environment Variables:**
```bash
FROM_EMAIL=your.email@gmail.com
GMAIL_APP_PASSWORD=your_16_character_app_password
```

**Setup Steps:**
1. Enable 2-Factor Authentication on Gmail
2. Go to Google Account → Security → App passwords
3. Generate app password for "Mail"
4. Set environment variables
5. Restart application

**Benefits:**
- Quick setup with existing Gmail account
- Familiar interface
- Free to use

**Limitations:**
- Daily sending limits
- May be flagged as personal email

### 3. Outlook SMTP (Microsoft Integration)

**Environment Variables:**
```bash
OUTLOOK_USER=your.email@outlook.com
OUTLOOK_PASS=your_password_or_app_password
```

**Setup Steps:**
1. Use Outlook/Hotmail email credentials
2. For security, generate app password
3. Set environment variables
4. Restart application

**Benefits:**
- Microsoft ecosystem integration
- Professional appearance

## Testing Email Configuration

### Via Web Interface
1. Navigate to `/admin/email-config`
2. View provider status
3. Send test email to verify configuration

### Via API
```bash
curl -X POST http://localhost:5000/api/admin/send-test-email \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "fromName": "Test"}'
```

## Email Service Usage

### In Code
```javascript
import { unifiedEmailService } from './services/unified-email';

// Send password reset
await unifiedEmailService.sendPasswordResetOTP(email, otp, fullName);

// Send welcome email
await unifiedEmailService.sendWelcomeEmail(email, fullName, password, assignedBy);

// Send task reminders
await unifiedEmailService.sendTaskReminder(email, fullName, tasks);

// Send test email
await unifiedEmailService.sendTestEmail(email, fromName);
```

### Configuration Status Check
```javascript
const status = unifiedEmailService.getConfigurationStatus();
console.log(status); // { sendGrid: true, gmail: false, outlook: false }
```

## Development Mode

When no email providers are configured, the service automatically falls back to console logging mode:

```
=== EMAIL FALLBACK (Console Mode) ===
To: user@example.com
Subject: Welcome to the Platform
HTML Content: <!DOCTYPE html>...
Time: 2025-06-19 10:30:00
Note: All email providers failed or not configured
====================================
```

## Production Deployment

### Recommended Configuration
```bash
# Primary provider
SENDGRID_API_KEY=your_production_sendgrid_key
FROM_EMAIL=noreply@yourcompany.com

# Backup provider (optional)
GMAIL_APP_PASSWORD=your_backup_gmail_password
```

### Environment Variables Summary
| Variable | Description | Required |
|----------|-------------|----------|
| `FROM_EMAIL` | Sender email address | Yes |
| `SENDGRID_API_KEY` | SendGrid API key | Optional |
| `GMAIL_APP_PASSWORD` | Gmail app password | Optional |
| `OUTLOOK_USER` | Outlook email address | Optional |
| `OUTLOOK_PASS` | Outlook password | Optional |

## Troubleshooting

### Email Not Sending
1. Check provider configuration status
2. Verify environment variables are set
3. Test with different email addresses
4. Check application logs for errors

### SendGrid Issues
- Verify API key permissions include Mail Send
- Check sender domain verification
- Review SendGrid activity logs

### Gmail SMTP Issues
- Ensure 2FA is enabled
- Verify app password is correct (16 characters)
- Check Gmail security settings

### Outlook SMTP Issues
- Verify credentials are correct
- Check if account requires app passwords
- Review Microsoft security settings

## Security Best Practices

1. **Use App Passwords** - Never use main account passwords
2. **Environment Variables** - Store credentials securely
3. **Sender Verification** - Verify sending domains
4. **Rate Limiting** - Monitor sending volumes
5. **Log Monitoring** - Track email delivery status

## Monitoring and Analytics

### Built-in Logging
All email attempts are logged with:
- Recipient address
- Success/failure status
- Provider used
- Timestamp
- Error details (if failed)

### SendGrid Analytics
When using SendGrid, access detailed analytics at:
- Delivery rates
- Open rates
- Click rates
- Bounce rates
- Spam reports

## Support

For email configuration assistance:
1. Check the web interface at `/admin/email-config`
2. Review application logs
3. Test with different providers
4. Verify environment variables

The unified email service ensures reliable email delivery with automatic failover between multiple providers, making it the robust default mail server for all application email needs.