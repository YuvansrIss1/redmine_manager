// Google Chat service for sending activity compliance warnings

export interface GoogleChatMessage {
  text: string;
  cards?: Array<{
    header?: {
      title: string;
      subtitle?: string;
      imageUrl?: string;
      imageStyle?: 'IMAGE' | 'AVATAR';
    };
    sections?: Array<{
      header?: string;
      widgets?: Array<{
        textParagraph?: {
          text: string;
        };
        keyValue?: {
          topLabel: string;
          content: string;
          contentMultiline?: boolean;
          icon?: string;
        };
        buttons?: Array<{
          textButton: {
            text: string;
            onClick: {
              openLink: {
                url: string;
              };
            };
          };
        }>;
      }>;
    }>;
  }>;
}

export interface UserChatNotification {
  userEmail: string;
  userName: string;
  missingDates: string[];
  totalMissingHours: number;
}

export class GoogleChatService {
  private readonly DEFAULT_WEBHOOK_URL = process.env.GOOGLE_CHAT_WEBHOOK_URL;
  
  constructor() {
    if (!this.DEFAULT_WEBHOOK_URL) {
      console.warn('Google Chat webhook URL not configured. Set GOOGLE_CHAT_WEBHOOK_URL environment variable.');
    }
  }

  /**
   * Check if Google Chat is configured
   */
  isConfigured(): boolean {
    return !!this.DEFAULT_WEBHOOK_URL;
  }

  /**
   * Send a message to Google Chat space
   */
  async sendMessage(message: GoogleChatMessage, webhookUrl?: string): Promise<boolean> {
    try {
      const url = webhookUrl || this.DEFAULT_WEBHOOK_URL;
      
      if (!url) {
        console.error('No Google Chat webhook URL available');
        return false;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      if (!response.ok) {
        console.error(`Google Chat API error: ${response.status} ${response.statusText}`);
        return false;
      }

      console.log('Google Chat message sent successfully');
      return true;

    } catch (error) {
      console.error('Error sending Google Chat message:', error);
      return false;
    }
  }

  /**
   * Send activity compliance warning to individual user
   */
  async sendUserActivityWarning(notification: UserChatNotification): Promise<boolean> {
    try {
      // Create a personalized warning message for the user
      const missingDatesText = notification.missingDates.join(', ');
      const daysCount = notification.missingDates.length;
      
      const message: GoogleChatMessage = {
        text: `⚠️ Daily Activity Compliance Alert for ${notification.userName}`,
        cards: [
          {
            header: {
              title: '⚠️ Daily Activity Compliance Alert',
              subtitle: `Missing ${daysCount} day${daysCount > 1 ? 's' : ''} of required 8-hour logging`,
              imageStyle: 'AVATAR'
            },
            sections: [
              {
                header: '📊 Missing Activity Summary',
                widgets: [
                  {
                    keyValue: {
                      topLabel: 'Employee',
                      content: notification.userName,
                      icon: 'PERSON'
                    }
                  },
                  {
                    keyValue: {
                      topLabel: 'Missing Days',
                      content: `${daysCount} day${daysCount > 1 ? 's' : ''}`,
                      icon: 'CLOCK'
                    }
                  },
                  {
                    keyValue: {
                      topLabel: 'Total Missing Hours',
                      content: `${notification.totalMissingHours} hours`,
                      icon: 'DESCRIPTION'
                    }
                  },
                  {
                    keyValue: {
                      topLabel: 'Dates',
                      content: missingDatesText,
                      contentMultiline: true,
                      icon: 'EVENT'
                    }
                  }
                ]
              },
              {
                header: '🎯 Required Action',
                widgets: [
                  {
                    textParagraph: {
                      text: `<b>Please ensure you log exactly 8 hours daily in Redmine.</b><br/>
                            • Update your time entries for the missing dates<br/>
                            • Contact your project manager if you need assistance<br/>
                            • HR has been notified of this compliance issue`
                    }
                  },
                  {
                    buttons: [
                      {
                        textButton: {
                          text: '🔗 Access Redmine',
                          onClick: {
                            openLink: {
                              url: 'https://pmt.infinitisoftware.net'
                            }
                          }
                        }
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      };

      return await this.sendMessage(message);

    } catch (error) {
      console.error(`Error sending activity warning to ${notification.userName}:`, error);
      return false;
    }
  }

  /**
   * Send bulk activity warnings to multiple users
   */
  async sendBulkUserWarnings(notifications: UserChatNotification[]): Promise<{
    successful: number;
    failed: number;
    results: Array<{ userEmail: string; success: boolean; error?: string }>;
  }> {
    const results: Array<{ userEmail: string; success: boolean; error?: string }> = [];
    let successful = 0;
    let failed = 0;

    console.log(`Sending Google Chat warnings to ${notifications.length} users...`);

    for (const notification of notifications) {
      try {
        const success = await this.sendUserActivityWarning(notification);
        
        if (success) {
          successful++;
          results.push({ userEmail: notification.userEmail, success: true });
          console.log(`  ✅ Warning sent to ${notification.userName} (${notification.userEmail})`);
        } else {
          failed++;
          results.push({ 
            userEmail: notification.userEmail, 
            success: false, 
            error: 'Failed to send Google Chat message' 
          });
          console.log(`  ❌ Failed to send warning to ${notification.userName} (${notification.userEmail})`);
        }

        // Small delay between messages to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        failed++;
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        results.push({ 
          userEmail: notification.userEmail, 
          success: false, 
          error: errorMessage 
        });
        console.error(`  ❌ Error sending warning to ${notification.userName}:`, error);
      }
    }

    console.log(`Google Chat warnings completed: ${successful} successful, ${failed} failed`);

    return {
      successful,
      failed,
      results
    };
  }

  /**
   * Send a test message to verify Google Chat configuration
   */
  async sendTestMessage(): Promise<boolean> {
    const testMessage: GoogleChatMessage = {
      text: '🧪 Google Chat Integration Test',
      cards: [
        {
          header: {
            title: '🧪 Test Message',
            subtitle: 'Infiniti Software Activity Monitoring System',
            imageStyle: 'AVATAR'
          },
          sections: [
            {
              widgets: [
                {
                  textParagraph: {
                    text: '✅ Google Chat integration is working correctly!'
                  }
                },
                {
                  keyValue: {
                    topLabel: 'System',
                    content: 'User Activity Monitoring',
                    icon: 'CLOCK'
                  }
                },
                {
                  keyValue: {
                    topLabel: 'Status',
                    content: 'Operational',
                    icon: 'STAR'
                  }
                }
              ]
            }
          ]
        }
      ]
    };

    return await this.sendMessage(testMessage);
  }
}

export const googleChatService = new GoogleChatService();