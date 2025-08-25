# Immediate Email Solution - AWS SES Sandbox Fix

## Current Problem
AWS SES Error: "554 Message rejected: Sending paused for this account"
This means your AWS SES account is in sandbox mode.

## Option 1: Fix AWS SES (Recommended)
1. **Log into AWS Console** → Simple Email Service
2. **Verify Email Address**: Add your sender email to verified identities
3. **Request Production Access**: Click "Request production access" button
4. **Current Config**: Keep using email-smtp.ap-south-1.amazonaws.com:587

## Option 2: Switch to Mailtrap (Testing)
Works immediately without app passwords:
```
Host: sandbox.smtp.mailtrap.io
Port: 2525
Security: None (STARTTLS)
Username: [Get from mailtrap.io - free signup]
Password: [Get from mailtrap.io]
```

## Option 3: Use Mailgun (Production)
Free tier: 5,000 emails/month
```
Host: smtp.mailgun.org
Port: 587
Security: STARTTLS
Username: postmaster@[your-domain].mailgun.org
Password: [Mailgun SMTP password]
```

## Option 4: Use SendGrid (Production)
Free tier: 100 emails/day
```
Host: smtp.sendgrid.net
Port: 587
Security: STARTTLS
Username: apikey
Password: [SendGrid API key]
```

## Quick Fix Instructions
1. Choose Option 1 (AWS SES fix) or Option 2 (Mailtrap testing)
2. Configure in admin panel at /admin/smtp-config
3. Test connection
4. Send test email

## Why No Gmail?
Gmail requires app passwords (2FA setup), but you mentioned not having this available.