// Email configuration constants
export const EMAIL_CONFIG = {
  // Custom SMTP Configuration
  SMTP: {
    host: process.env.CUSTOM_SMTP_HOST || "email-smtp.ap-south-1.amazonaws.com",
    port: parseInt(process.env.CUSTOM_SMTP_PORT || "587"),
    secure: process.env.CUSTOM_SMTP_PORT === "465", // Use SSL for port 465, STARTTLS for others
    username: process.env.CUSTOM_SMTP_USERNAME || process.env.AWS_SES_SMTP_USERNAME || "AWS_API_KEY",
    password: process.env.CUSTOM_SMTP_PASSWORD || process.env.AWS_SES_SMTP_PASSWORD || "BBfclLDJhghC+UDlXbumVyMoXnmQjDQ3ybx/HmoxvtFy",
    fromAddress: process.env.CUSTOM_SMTP_FROM || "noreply-test@infinitisoftware.net"
  },
  
  // Email templates and settings
  TEMPLATES: {
    fromName: "Infiniti Software - Task Management System",
    replyTo: "noreply-test@infinitisoftware.net",
    footer: "This is an automated message from Infiniti Software. Please do not reply to this email."
  }
};

export default EMAIL_CONFIG;