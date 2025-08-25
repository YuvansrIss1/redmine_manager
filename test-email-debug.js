// Simple email configuration test
import { customSMTPService } from './server/custom-smtp-service.js';

async function testEmailConfig() {
  console.log('Testing email configuration...');
  
  const isConfigured = customSMTPService.isConfigured();
  console.log('Email service configured:', isConfigured);
  
  if (isConfigured) {
    const config = customSMTPService.getConfig();
    console.log('SMTP Config:', {
      host: config.host,
      port: config.port,
      secure: config.secure,
      username: config.username ? '***' : 'not set',
      fromAddress: config.fromAddress
    });
    
    const testResult = await customSMTPService.testConnection();
    console.log('Connection test:', testResult);
  } else {
    console.log('Environment variables:', {
      GMAIL_USER: process.env.GMAIL_USER ? 'set' : 'missing',
      GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD ? 'set' : 'missing'
    });
  }
}

testEmailConfig().catch(console.error);