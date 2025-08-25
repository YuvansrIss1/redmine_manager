# Task Reminders Setup Guide

## Issue: Task Reminders Not Working

The Task Reminders feature requires two things to work properly:

### 1. Admin Authentication
- You must be logged in with admin credentials
- Default admin login: `hr@infinitisoftware.net` / `admin123`
- Go to `/login` page and use these credentials

### 2. Email Service Configuration
The system needs Gmail SMTP credentials to send reminder emails.

#### Quick Fix - Set Environment Variables:
1. Go to the "Secrets" tab in Replit (lock icon in sidebar)
2. Add these two secrets:
   - `GMAIL_USER`: Your Gmail address (e.g., yourcompany@gmail.com)
   - `GMAIL_APP_PASSWORD`: Your Gmail App Password (not regular password)

#### How to Get Gmail App Password:
1. Go to Google Account settings
2. Enable 2-Factor Authentication
3. Go to "App passwords"
4. Generate a new app password for "Mail"
5. Use this 16-character password as `GMAIL_APP_PASSWORD`

#### Alternative - Use Admin Panel:
1. Log in as admin (`hr@infinitisoftware.net`)
2. Go to Email Configuration page
3. Configure Gmail SMTP settings

## Current Status:
- ❌ Email service not configured (missing Gmail credentials)
- ❌ Users not logged in as admin
- ✅ Redmine integration working
- ✅ Task fetching working

## Steps to Fix:
1. Add Gmail credentials to Replit Secrets
2. Restart the application
3. Log in as admin
4. Test sending a task reminder

## After Fix:
Task reminders will:
- Send professional emails to assigned users
- Track reminder history
- Show success/error messages
- Update reminder counts