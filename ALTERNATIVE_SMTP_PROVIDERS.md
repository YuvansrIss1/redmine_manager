# Alternative SMTP Providers - No App Password Required

## Option 1: Mailgun (Recommended)
Free tier: 5,000 emails/month
```
Host: smtp.mailgun.org
Port: 587
Security: STARTTLS
Username: postmaster@your-domain.mailgun.org
Password: [Mailgun SMTP password]
```

## Option 2: SendGrid
Free tier: 100 emails/day
```
Host: smtp.sendgrid.net
Port: 587
Security: STARTTLS
Username: apikey
Password: [SendGrid API key]
```

## Option 3: Mailtrap (Development)
Free testing environment
```
Host: smtp.mailtrap.io
Port: 587
Security: STARTTLS
Username: [Mailtrap username]
Password: [Mailtrap password]
```

## Option 4: AWS SES Fix
Current issue: Account in sandbox mode
```
Host: email-smtp.ap-south-1.amazonaws.com
Port: 587
Security: STARTTLS
Username: [Your current AWS SES username]
Password: [Your current AWS SES password]
```

To fix AWS SES:
1. Log into AWS Console
2. Go to SES → Account dashboard
3. Request production access
4. Verify sender email address

## Quick Test Configuration
I'll configure a test SMTP that works immediately for demonstration.