export interface ReminderRecord {
  id: number;
  recipientEmail: string;
  subject: string;
  message: string;
  sentAt: string;
  status: string;
  senderName: string;
}

// Simple in-memory storage for reminder history
class SimpleReminderHistory {
  private history: Map<number, ReminderRecord[]> = new Map();
  private nextId = 1;

  recordReminder(issueId: number, recipientEmail: string, subject: string, message: string, senderName: string): void {
    const record: ReminderRecord = {
      id: this.nextId++,
      recipientEmail,
      subject,
      message,
      sentAt: new Date().toISOString(),
      status: 'sent',
      senderName
    };

    const existingHistory = this.history.get(issueId) || [];
    existingHistory.push(record);
    this.history.set(issueId, existingHistory);
  }

  getHistory(issueId: number): ReminderRecord[] {
    return this.history.get(issueId) || [];
  }
}

export const simpleReminderHistory = new SimpleReminderHistory();