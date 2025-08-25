# Infiniti Analytics Dashboard - Enhanced Reminder & Escalation System

## Overview
The Infiniti Analytics Dashboard is a full-stack web application that provides AI-powered productivity analytics using Redmine time tracking data. The application features an enhanced reminder and escalation system for task compliance monitoring.

## Key Features Implemented

### ✅ Enhanced Reminder & Escalation System
- **12-Hour Reminders**: Automatic email reminders for users who haven't logged 8+ hours or have pending tasks
- **24-Hour Escalations**: Escalation emails to HR and team managers for persistent non-compliance
- **Compliance Tracking**: Comprehensive database tracking of reminder status, escalation history, and timestamps
- **Professional Email Templates**: Branded HTML email templates for all notifications
- **API Endpoints**: RESTful endpoints for manual testing and system control

### ✅ Core System Components
- **Frontend**: React 18 with TypeScript, Vite, Tailwind CSS, Radix UI
- **Backend**: Node.js with Express, TypeScript, PostgreSQL with Drizzle ORM
- **Authentication**: Express sessions with passport-local
- **Email Service**: Nodemailer with Gmail SMTP configuration
- **Scheduling**: Automated compliance checks every 2 hours
- **Database**: PostgreSQL with comprehensive tracking tables

## API Endpoints

### Compliance System
- `POST /api/compliance/check` - Manual compliance check and reminder trigger
- `GET /api/compliance/tracking/:date` - Get compliance tracking data for specific date
- `GET /api/compliance/summary` - Get 7-day compliance summary
- `POST /api/scheduler/test-compliance` - Test scheduler functionality

## Database Schema

### New Tables Added
- `reminder_tracking` - Tracks daily compliance status and reminder history
- `escalation_tracking` - Records escalation emails sent to HR and managers  
- `daily_compliance_tracking` - Daily summary of compliance metrics

## Installation & Setup

1. **Environment Variables**
   ```bash
   DATABASE_URL=postgresql://...
   GMAIL_USER=your-email@gmail.com
   GMAIL_APP_PASSWORD=your-app-password
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Database Setup**
   ```bash
   npm run db:push
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Build for Production**
   ```bash
   npm run build
   npm start
   ```

## Email Service Configuration

The system uses a stable email service with automatic session management:
- Gmail SMTP integration with app passwords
- Professional HTML email templates
- Automatic retry logic for failed emails
- Session persistence for reliable delivery

## Scheduler Configuration

- Runs compliance checks every 2 hours automatically
- Manual trigger available via API endpoints
- Configurable reminder (12h) and escalation (24h) intervals
- HR email: hr@infinitisoftware.net

## Testing the System

Use the test script to create sample data and verify functionality:
```bash
# Import and run in Node.js console
import { runComplianceTest } from './server/test-compliance-system';
await runComplianceTest();
```

## Recent Updates

- ✅ Logo updated to white color for dark theme compatibility
- ✅ All LSP errors resolved
- ✅ Project cleaned and optimized for download
- ✅ Enhanced reminder and escalation system fully functional
- ✅ API endpoints for manual testing implemented
- ✅ Comprehensive email templates created
- ✅ Database tracking and compliance monitoring active

## Architecture Notes

- Uses READ-ONLY approach for Redmine integration (no core modifications)
- Scheduled data synchronization from Redmine to PostgreSQL
- Enhanced email delivery with Gmail SMTP
- Professional branding with Infiniti Software identity
- Dark/light theme support with automatic logo color switching

## Support

For technical issues or configuration help, refer to:
- Email setup guides in project documentation
- Database schema in `shared/schema.ts`
- API documentation via endpoint testing
- Scheduler configuration in `server/services/scheduler.ts`