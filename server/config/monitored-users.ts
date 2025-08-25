// Configuration for users who should receive task reminders and daily activity monitoring emails
export const MONITORED_USERS = [
  {
    email: 'balamurugan@infinitisoftware.net',
    name: 'Balamurugan',
    department: 'Development',
    active: true
  },
  {
    email: 'senthil@infinitisoftware.net',
    name: 'Senthil',
    department: 'Development',
    active: true
  },
  {
    email: 'priyadharshini@infinitisoftware.net',
    name: 'Priyadharshini',
    department: 'Development',
    active: true
  },
  {
    email: 'lokesh.d@infinitisoftware.net',
    name: 'Lokesh D',
    department: 'Development',
    active: true
  },
  {
    email: 'senthilkumar@infinitisoftware.net',
    name: 'Senthilkumar',
    department: 'Development',
    active: true
  },
  {
    email: 'balaji@infinitisoftware.net',
    name: 'Balaji',
    department: 'Development',
    active: true
  },
  {
    email: 'srividhya@infinitisoftware.net',
    name: 'Srividhya',
    department: 'Development',
    active: true
  }
];

// HR notification settings
export const HR_NOTIFICATIONS = {
  email: 'hr@infinitisoftware.com',
  cc: ['hr@infinitisoftware.net'],
  dailyReportTime: '09:00', // 9 AM daily reports
  weeklyReportDay: 'Monday'
};

// Email configuration
export const EMAIL_CONFIG = {
  compliance: {
    dailyHoursRequired: 8,
    reminderIntervalHours: 12,
    escalationAfterDays: 3
  },
  taskReminders: {
    overdueThresholdDays: 1,
    reminderFrequencyHours: 24,
    maxReminders: 3
  }
};