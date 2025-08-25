# Gmail SMTP Setup - Immediate Fix for Email Issues

## Quick Setup Instructions

1. **Use Gmail Account**: Any Gmail account works
2. **Enable 2-Factor Authentication** (required for app passwords)
3. **Generate App Password**:
   - Go to: Google Account → Security → App passwords
   - Select "Mail" as the app
   - Copy the 16-character password

## SMTP Configuration Settings

```
Host: smtp.gmail.com
Port: 587
Security: STARTTLS (not SSL)
Username: your-email@gmail.com
Password: [16-character app password]
From Address: your-email@gmail.com
From Name: Redmine Analytics System
```

## Why Gmail SMTP Works Better

- **No Sandbox Mode**: Gmail SMTP works immediately
- **Reliable Delivery**: High deliverability rates
- **Free**: No additional costs
- **Easy Setup**: Takes 5 minutes to configure

## Alternative Providers (If Gmail Not Available)

### Outlook/Hotmail
```
Host: smtp-mail.outlook.com
Port: 587
Security: STARTTLS
Username: your-email@outlook.com
Password: your-password
```

### Yahoo Mail
```
Host: smtp.mail.yahoo.com
Port: 587
Security: STARTTLS
Username: your-email@yahoo.com
Password: [App password required]
```

## Next Steps

1. Choose Gmail (recommended) or another provider
2. Get the app password/credentials
3. Configure in admin panel at `/admin/smtp-config`
4. Test email delivery
5. AWS SES can be fixed later by requesting production access