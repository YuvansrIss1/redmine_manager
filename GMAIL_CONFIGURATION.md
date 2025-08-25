# Gmail SMTP Configuration Guide

## Step 1: Enable 2-Factor Authentication
1. Go to your Google Account settings
2. Navigate to Security > 2-Step Verification
3. Enable 2-Step Verification if not already enabled

## Step 2: Generate App Password
1. Go to Google Account settings > Security
2. Under "2-Step Verification", click on "App passwords"
3. Select "Mail" as the app and "Other" as the device
4. Enter "Time Tracking Dashboard" as the device name
5. Click "Generate" and copy the 16-character password

## Step 3: Configure Environment Variables
Add these environment variables to your project:

```
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-character-app-password
```

## Step 4: Test Configuration
Use the admin panel to test the email configuration or call the API endpoint:
```
POST /api/admin/test-email
{
  "testEmail": "test@example.com"
}
```

## Gmail SMTP Settings Used:
- Host: smtp.gmail.com
- Port: 587
- Security: STARTTLS
- Authentication: Required

## Troubleshooting:
- Ensure 2FA is enabled on your Gmail account
- Use App Password, not your regular Gmail password
- Check that "Less secure app access" is disabled (use App Password instead)
- Verify the email address and app password are correct