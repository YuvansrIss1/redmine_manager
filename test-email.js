// Quick test script to verify email functionality
import { customSMTPService } from './server/custom-smtp-service.js';

async function testEmailService() {
  console.log('Testing SMTP connection...');
  
  // Test connection
  const connectionResult = await customSMTPService.testConnection();
  console.log('Connection test result:', connectionResult);
  
  if (connectionResult.success) {
    console.log('Testing email send...');
    // Test sending an email
    const emailResult = await customSMTPService.sendEmail(
      'hr@infinitisoftware.net',
      'Email Service Test',
      '<h2>Email Service Test</h2><p>This is a test email to verify the email service is working properly.</p>'
    );
    console.log('Email send result:', emailResult);
  }
}

testEmailService().catch(console.error);