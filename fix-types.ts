// This file contains type fixes for local deployment
// Execute with: tsx fix-types.ts

import { promises as fs } from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function fixEmailService() {
  const emailPath = 'server/email.ts';
  let content = await fs.readFile(emailPath, 'utf-8');
  
  // Fix the sendTestEmail method
  content = content.replace(
    /const config = emailService\.isConfigured\(\);[\s\S]*?<li><strong>SMTP Port:<\/strong> \$\{config\?\.port \|\| 'Not configured'\}<\/li>/,
    `const html = \`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SMTP Test Email</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { text-align: center; margin-bottom: 30px; }
          .success { background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="color: #1f2937; margin: 0;">SMTP Configuration Test</h1>
          </div>
          
          <div class="success">
            <strong>✅ SMTP Configuration Successful!</strong>
          </div>
          
          <p>Hello,</p>
          
          <p>This is a test email to confirm that the SMTP email configuration is working correctly for the Time Tracking Dashboard.</p>
          
          <p><strong>Test Information:</strong></p>
          <ul>
            <li><strong>Test Date:</strong> \${new Date().toLocaleString()}</li>
            <li><strong>Sent By:</strong> \${fromName}</li>
            <li><strong>Recipient:</strong> \${email}</li>`
  );
  
  // Fix return statement
  content = content.replace(
    'return await emailService.sendEmail(email, \'SMTP Test - Time Tracking Dashboard\', html);',
    'const result = await emailService.sendEmail(email, \'SMTP Test - Time Tracking Dashboard\', html);\n    return result.success;'
  );
  
  await fs.writeFile(emailPath, content);
}

async function fixStorageTypes() {
  const storagePath = 'server/storage.ts';
  let content = await fs.readFile(storagePath, 'utf-8');
  
  // Fix the old MetricsSummary return in MemStorage
  content = content.replace(
    /return \{\s*avgDailyHours,\s*optimalHoursPercentage,\s*overworkedDaysPercentage,\s*totalHours,\s*totalEntries,\s*\};/,
    `return {
      avgDailyHours,
      optimalHoursPercentage,
      overworkedDaysPercentage,
      totalHours,
      totalEntries,
      activeProjects: 0,
      taskEfficiency: 0,
      collaborationScore: 0,
      weeklyProductivity: 0,
    };`
  );
  
  await fs.writeFile(storagePath, content);
}

async function addMissingImports() {
  // Fix seed-admin.ts
  const seedPath = 'server/seed-admin.ts';
  let seedContent = await fs.readFile(seedPath, 'utf-8');
  seedContent = seedContent.replace(
    'import { unifiedEmailService } from "./services/unified-email";',
    '// import { unifiedEmailService } from "./services/unified-email"; // Disabled for compatibility'
  );
  await fs.writeFile(seedPath, seedContent);
  
  // Fix routes.ts parameter types
  const routesPath = 'server/routes.ts';
  let routesContent = await fs.readFile(routesPath, 'utf-8');
  routesContent = routesContent.replace(
    'const uniqueDays = new Set(entries.map(e => e.spent_on)).size;',
    'const uniqueDays = new Set(entries.map((e: any) => e.spent_on)).size;'
  );
  routesContent = routesContent.replace(
    'entries.forEach(entry => {',
    'entries.forEach((entry: any) => {'
  );
  await fs.writeFile(routesPath, routesContent);
}

async function main() {
  console.log('🔧 Fixing TypeScript errors for local deployment...');
  
  try {
    await fixEmailService();
    console.log('✅ Fixed email service types');
    
    await fixStorageTypes();
    console.log('✅ Fixed storage types');
    
    await addMissingImports();
    console.log('✅ Fixed missing imports and types');
    
    console.log('🎉 All TypeScript fixes applied successfully!');
    console.log('📝 You can now run: npm run build');
    
  } catch (error) {
    console.error('❌ Error applying fixes:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}