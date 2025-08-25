# Email Configuration Options

## Available Email Methods

### Method 1: Gmail with App Password (Recommended)
1. Go to Google Account Settings → Security
2. Enable 2-Step Verification
3. Go to App Passwords
4. Generate password for "Mail"
5. Set environment variable: `GMAIL_APP_PASSWORD=your_16_char_password`

### Method 2: Custom SMTP Server
Set these environment variables:
- `SMTP_HOST=your.smtp.server.com`
- `SMTP_PORT=587` (or 465 for SSL)
- `SMTP_USER=your_email@domain.com`
- `SMTP_PASS=your_password`
- `SMTP_SECURE=false` (true for SSL)

### Method 3: Office 365/Outlook
Set these environment variables:
- `OUTLOOK_USER=your_email@outlook.com`
- `OUTLOOK_PASS=your_password`

### Method 4: SendGrid (Fallback)
Set environment variable:
- `SENDGRID_API_KEY=your_sendgrid_api_key`

## Current Configuration
- Sender: lokesh.d@infinitisoftware.net
- System will try methods in order until one works
- Falls back to console logging if no method configured