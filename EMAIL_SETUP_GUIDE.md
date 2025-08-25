# Email Configuration Guide

This application supports multiple email providers for reliable email delivery. The system automatically tries different providers until one succeeds.

## Supported Email Providers

### 1. SendGrid (Recommended)
**Why SendGrid?** Most reliable for application emails, better deliverability, detailed analytics.

**Setup:**
1. Create account at [SendGrid](https://sendgrid.com/)
2. Generate API Key in Settings → API Keys
3. Set environment variable: `SENDGRID_API_KEY=your_api_key_here`

**Pros:** High deliverability, detailed analytics, no daily limits
**Cons:** Requires account setup and verification

### 2. Gmail SMTP
**Why Gmail?** Easy setup if you already have Gmail, familiar interface.

**Setup:**
1. Enable 2-factor authentication on your Gmail account
2. Go to Google Account → Security → App passwords
3. Generate app password for "Mail"
4. Set environment variable: `GMAIL_APP_PASSWORD=your_16_char_app_password`

**Pros:** Easy setup, familiar
**Cons:** Daily sending limits, less reliable for bulk emails

### 3. Outlook/Hotmail SMTP
**Why Outlook?** Alternative Microsoft option.

**Setup:**
1. Set environment variables:
   - `OUTLOOK_USER=your_outlook_email@outlook.com`
   - `OUTLOOK_PASS=your_password_or_app_password`

**Pros:** Microsoft ecosystem integration
**Cons:** Limited features compared to dedicated services

## Configuration Priority

The system tries providers in this order:
1. **SendGrid** (if SENDGRID_API_KEY is set)
2. **Gmail SMTP** (if GMAIL_APP_PASSWORD is set)
3. **Outlook SMTP** (if OUTLOOK_USER and OUTLOOK_PASS are set)

## Environment Variables

```bash
# SendGrid (Recommended)
SENDGRID_API_KEY=SG.your_api_key_here

# Gmail SMTP
GMAIL_APP_PASSWORD=your_16_character_app_password
FROM_EMAIL=your_gmail@gmail.com

# Outlook SMTP (Optional)
OUTLOOK_USER=your_email@outlook.com
OUTLOOK_PASS=your_password

# General Settings
FROM_EMAIL=noreply@yourdomain.com
CLIENT_URL=https://your-app-domain.com
REDMINE_BASE_URL=https://your-redmine-url.com
```

## Testing Email Configuration

### API Endpoints

1. **Check Provider Status:**
   ```bash
   GET /api/admin/email-status
   ```
   Returns which providers are configured and available.

2. **Send Test Email:**
   ```bash
   POST /api/admin/send-test-email
   Content-Type: application/json
   
   {
     "email": "test@example.com",
     "fromName": "System Administrator"
   }
   ```

### Using the Admin Interface

1. Log in as admin
2. Go to Settings → Email Configuration
3. Click "Test Email Configuration"
4. Enter test email address
5. Check if email is received

## Email Types Supported

### 1. Password Reset Emails
- Sent when users request password reset
- Contains secure OTP code
- 15-minute expiration

### 2. Welcome Emails
- Sent when admin creates new user accounts
- Contains temporary login credentials
- Includes login link

### 3. Task Reminder Emails
- Sent for overdue tasks
- Can be triggered manually or automatically
- Contains task details and project information

### 4. Test Emails
- For configuration verification
- Shows provider status
- Includes timestamp and sender info

## Troubleshooting

### Common Issues

**Gmail Authentication Errors:**
- Ensure 2-factor authentication is enabled
- Use app password, not regular password
- Check if "Less secure app access" is disabled (it should be)

**SendGrid Delivery Issues:**
- Verify API key is correct
- Check sender authentication in SendGrid dashboard
- Ensure FROM_EMAIL domain is verified

**General Email Issues:**
- Check spam/junk folder
- Verify email addresses are correct
- Check server logs for detailed error messages

### Debug Mode

Enable verbose logging by checking the browser console and server logs. Email sending attempts are logged with provider details and error messages.

### Testing Multiple Providers

To test failover:
1. Configure multiple providers
2. Temporarily disable one (remove env variable)
3. Send test email
4. Check logs to see which provider was used

## Security Best Practices

1. **Use App Passwords:** Never use main account passwords
2. **Environment Variables:** Store all credentials in environment variables
3. **Domain Verification:** Verify your sending domain with email providers
4. **Monitor Usage:** Check email provider dashboards for usage and delivery rates
5. **Regular Testing:** Test email functionality regularly

## Production Deployment

For production:
1. Use SendGrid as primary provider (most reliable)
2. Configure Gmail as backup
3. Set up proper domain authentication (SPF, DKIM, DMARC)
4. Monitor delivery rates and bounce rates
5. Configure proper FROM_EMAIL with your domain

## Support

If you encounter issues:
1. Check this guide first
2. Review server logs for error details
3. Test with simple providers (Gmail) before complex ones
4. Verify environment variables are properly set
5. Contact support with specific error messages and configuration details