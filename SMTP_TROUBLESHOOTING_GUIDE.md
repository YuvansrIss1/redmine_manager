# SMTP Email Configuration Guide

## Current Issue: AWS SES Account Paused

Your AWS SES account is showing "554 Message rejected: Sending paused for this account" which indicates:

1. **Sandbox Mode**: Your AWS SES account is in sandbox mode (can only send to verified emails)
2. **Account Suspension**: Billing issues or policy violations may have paused your account
3. **Unverified Sender**: The sender email address may not be verified

## Immediate Solutions

### Option 1: Fix AWS SES Account
1. **Log into AWS Console** → Simple Email Service (SES)
2. **Check Account Status** in the dashboard
3. **Verify Sender Email**: Go to "Verified identities" and verify your sender email
4. **Request Production Access**: Click "Request production access" to move out of sandbox
5. **Check Billing**: Ensure your AWS account has valid payment method

### Option 2: Switch to Gmail SMTP (Recommended)
```
Host: smtp.gmail.com
Port: 587
Security: STARTTLS
Username: your-gmail@gmail.com
Password: App Password (not regular password)
```

**Setup Steps:**
1. Enable 2-factor authentication on your Gmail account
2. Generate an "App Password" in Google Account settings
3. Use this app password instead of your regular Gmail password

### Option 3: Use Outlook/Hotmail SMTP
```
Host: smtp-mail.outlook.com
Port: 587
Security: STARTTLS
Username: your-email@outlook.com
Password: Your Outlook password
```

### Option 4: Use Yahoo SMTP
```
Host: smtp.mail.yahoo.com
Port: 587 or 465
Security: STARTTLS (587) or SSL/TLS (465)
Username: your-email@yahoo.com
Password: App Password required
```

## Testing Your Configuration

After setting up any SMTP provider:
1. Save the configuration in the admin panel
2. Click "Test Connection" to verify settings
3. Send a test email to confirm delivery

## Common Port Settings

| Provider | Host | Port | Security |
|----------|------|------|----------|
| Gmail | smtp.gmail.com | 587 | STARTTLS |
| Outlook | smtp-mail.outlook.com | 587 | STARTTLS |
| Yahoo | smtp.mail.yahoo.com | 587/465 | STARTTLS/SSL |
| AWS SES | email-smtp.region.amazonaws.com | 465/587 | SSL/STARTTLS |

## Troubleshooting Tips

- **Port 465**: Use SSL/TLS encryption (secure: true)
- **Port 587**: Use STARTTLS encryption (secure: false)
- **Authentication errors**: Verify username/password combination
- **Connection timeouts**: Check firewall settings and host address
- **App passwords**: Most providers require app-specific passwords instead of regular passwords

## Next Steps

1. Choose one of the alternative SMTP providers above
2. Configure it in the admin panel at `/admin/smtp-config`
3. Test the connection before sending emails
4. For AWS SES: Request production access to resolve the current issue