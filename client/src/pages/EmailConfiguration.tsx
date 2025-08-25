import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Mail, Send, AlertTriangle, Settings } from "lucide-react";

interface EmailConfig {
  providers: {
    sendGrid: boolean;
    gmail: boolean;
    outlook: boolean;
  };
  fromEmail: string;
  configured: boolean;
}

export default function EmailConfiguration() {
  const [config, setConfig] = useState<EmailConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [testEmail, setTestEmail] = useState("");
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    fetchEmailConfig();
  }, []);

  const fetchEmailConfig = async () => {
    try {
      const response = await fetch("/api/admin/email-config");
      if (response.ok) {
        const data = await response.json();
        setConfig(data);
      }
    } catch (error) {
      console.error("Failed to fetch email configuration:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendTestEmail = async () => {
    if (!testEmail) return;

    setTestLoading(true);
    setTestResult(null);

    try {
      const response = await fetch("/api/admin/send-test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmail, fromName: "Email Configuration Test" })
      });

      const data = await response.json();
      setTestResult({
        success: response.ok,
        message: data.message || data.error || "Test completed"
      });
    } catch (error) {
      setTestResult({
        success: false,
        message: "Failed to send test email"
      });
    } finally {
      setTestLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading email configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6" />
        <h1 className="text-3xl font-bold">Email Configuration</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Configuration Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email Provider Status
            </CardTitle>
            <CardDescription>
              Current email service configuration and provider availability
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Overall Status</span>
              <Badge variant={config?.configured ? "default" : "destructive"}>
                {config?.configured ? "Configured" : "Not Configured"}
              </Badge>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>SendGrid</span>
                {config?.providers.sendGrid ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
              </div>

              <div className="flex items-center justify-between">
                <span>Gmail SMTP</span>
                {config?.providers.gmail ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
              </div>

              <div className="flex items-center justify-between">
                <span>Outlook SMTP</span>
                {config?.providers.outlook ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between">
                <span className="font-medium">From Address</span>
                <span className="text-sm text-muted-foreground">{config?.fromEmail}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Email */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              Test Email Service
            </CardTitle>
            <CardDescription>
              Send a test email to verify the email configuration is working
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="testEmail">Test Email Address</Label>
              <Input
                id="testEmail"
                type="email"
                placeholder="your.email@example.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
              />
            </div>

            <Button 
              onClick={sendTestEmail} 
              disabled={!testEmail || testLoading}
              className="w-full"
            >
              {testLoading ? "Sending..." : "Send Test Email"}
            </Button>

            {testResult && (
              <Alert variant={testResult.success ? "default" : "destructive"}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{testResult.message}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Configuration Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Email Provider Setup Guide</CardTitle>
          <CardDescription>
            Configure email providers to enable reliable email delivery for the application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="sendgrid" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="sendgrid">SendGrid</TabsTrigger>
              <TabsTrigger value="gmail">Gmail</TabsTrigger>
              <TabsTrigger value="outlook">Outlook</TabsTrigger>
            </TabsList>

            <TabsContent value="sendgrid" className="space-y-4">
              <div className="space-y-3">
                <h4 className="font-semibold">SendGrid Configuration</h4>
                <p className="text-sm text-muted-foreground">
                  Most reliable for application emails with high deliverability rates.
                </p>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p className="font-medium">Required Environment Variable:</p>
                  <code className="block text-sm bg-background p-2 rounded border">
                    SENDGRID_API_KEY=your_sendgrid_api_key_here
                  </code>
                </div>
                <div className="space-y-1">
                  <p className="font-medium">Setup Steps:</p>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Create an account at SendGrid</li>
                    <li>Go to Settings → API Keys</li>
                    <li>Create a new API key with Mail Send permissions</li>
                    <li>Add the API key to your environment variables</li>
                  </ol>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="gmail" className="space-y-4">
              <div className="space-y-3">
                <h4 className="font-semibold">Gmail SMTP Configuration</h4>
                <p className="text-sm text-muted-foreground">
                  Easy setup using your existing Gmail account with app passwords.
                </p>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p className="font-medium">Required Environment Variables:</p>
                  <code className="block text-sm bg-background p-2 rounded border">
                    FROM_EMAIL=your.email@gmail.com<br/>
                    GMAIL_APP_PASSWORD=your_16_character_app_password
                  </code>
                </div>
                <div className="space-y-1">
                  <p className="font-medium">Setup Steps:</p>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Enable 2-Factor Authentication on your Gmail account</li>
                    <li>Go to Google Account → Security → App passwords</li>
                    <li>Generate an app password for "Mail"</li>
                    <li>Add both environment variables</li>
                  </ol>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="outlook" className="space-y-4">
              <div className="space-y-3">
                <h4 className="font-semibold">Outlook SMTP Configuration</h4>
                <p className="text-sm text-muted-foreground">
                  Microsoft Outlook/Hotmail SMTP service integration.
                </p>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p className="font-medium">Required Environment Variables:</p>
                  <code className="block text-sm bg-background p-2 rounded border">
                    OUTLOOK_USER=your.email@outlook.com<br/>
                    OUTLOOK_PASS=your_password_or_app_password
                  </code>
                </div>
                <div className="space-y-1">
                  <p className="font-medium">Setup Steps:</p>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Use your Outlook/Hotmail email and password</li>
                    <li>For enhanced security, use app passwords instead</li>
                    <li>Add both environment variables</li>
                    <li>Restart the application</li>
                  </ol>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Email Features */}
      <Card>
        <CardHeader>
          <CardTitle>Email Features</CardTitle>
          <CardDescription>
            Available email functionality in the application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-semibold">Authentication Emails</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Password reset OTP codes</li>
                <li>• Welcome emails for new users</li>
                <li>• Account activation notifications</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Task Management</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Overdue task reminders</li>
                <li>• Task assignment notifications</li>
                <li>• Project deadline alerts</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}