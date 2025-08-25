import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle, Mail, Send, Settings, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface SMTPConfig {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  fromAddress: string;
  fromName?: string;
}

interface SMTPStatus {
  configured: boolean;
  config: SMTPConfig | null;
}

export default function SMTPConfiguration() {
  const [smtpStatus, setSMTPStatus] = useState<SMTPStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [formData, setFormData] = useState({
    host: '',
    port: '465',
    secure: true,
    username: '',
    password: '',
    fromAddress: '',
    fromName: 'System Notifications'
  });
  
  const [testEmail, setTestEmail] = useState('');

  useEffect(() => {
    fetchSMTPStatus();
  }, []);

  const fetchSMTPStatus = async () => {
    try {
      const response = await fetch('/api/admin/smtp-config');
      if (response.ok) {
        const data = await response.json();
        setSMTPStatus(data);
        
        if (data.config) {
          setFormData({
            host: data.config.host || '',
            port: data.config.port?.toString() || '465',
            secure: data.config.secure || false,
            username: data.config.username || '',
            password: '',
            fromAddress: data.config.fromAddress || '',
            fromName: data.config.fromName || 'System Notifications'
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch SMTP status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setMessage(null);
  };

  const handleSave = async () => {
    if (!formData.host || !formData.port || !formData.username || !formData.password || !formData.fromAddress) {
      setMessage({ type: 'error', text: 'All fields are required' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/admin/smtp-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: result.message });
        await fetchSMTPStatus();
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save SMTP configuration' });
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setMessage(null);

    try {
      const response = await fetch('/api/admin/smtp-test', {
        method: 'POST'
      });

      const result = await response.json();
      setMessage({ 
        type: result.success ? 'success' : 'error', 
        text: result.message 
      });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to test SMTP connection' });
    } finally {
      setTesting(false);
    }
  };

  const handleSendTest = async () => {
    if (!testEmail) {
      setMessage({ type: 'error', text: 'Please enter an email address for testing' });
      return;
    }

    setSendingTest(true);
    setMessage(null);

    try {
      const response = await fetch('/api/admin/smtp-send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail })
      });

      const result = await response.json();
      setMessage({ 
        type: result.success ? 'success' : 'error', 
        text: result.success ? `Test email sent to ${testEmail}` : result.message 
      });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to send test email' });
    } finally {
      setSendingTest(false);
    }
  };

  const handleClearConfig = async () => {
    if (!confirm('Are you sure you want to clear the SMTP configuration?')) return;

    try {
      const response = await fetch('/api/admin/smtp-config', {
        method: 'DELETE'
      });

      const result = await response.json();
      if (response.ok) {
        setMessage({ type: 'success', text: result.message });
        setFormData({
          host: '',
          port: '587',
          secure: false,
          username: '',
          password: '',
          fromAddress: '',
          fromName: 'System Notifications'
        });
        await fetchSMTPStatus();
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to clear SMTP configuration' });
    }
  };

  if (loading) {
    return <div>Loading SMTP configuration...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">SMTP Configuration</h1>
        <p className="text-muted-foreground">
          Configure your custom SMTP server for sending email notifications
        </p>
      </div>

      {message && (
        <Alert className={message.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          {message.type === 'success' ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            SMTP Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <span>SMTP Service</span>
            {smtpStatus?.configured ? (
              <Badge variant="default" className="bg-green-100 text-green-800">
                <CheckCircle className="h-3 w-3 mr-1" />
                Configured
              </Badge>
            ) : (
              <Badge variant="destructive">
                <AlertCircle className="h-3 w-3 mr-1" />
                Not Configured
              </Badge>
            )}
          </div>
          
          {smtpStatus?.config && (
            <div className="mt-4 p-3 bg-muted rounded-lg text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div>Host: {smtpStatus.config.host}</div>
                <div>Port: {smtpStatus.config.port}</div>
                <div>Security: {smtpStatus.config.secure ? 'SSL' : 'TLS'}</div>
                <div>From: {smtpStatus.config.fromAddress}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Configuration Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            SMTP Server Configuration
          </CardTitle>
          <CardDescription>
            Enter your SMTP server details to enable email notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="host">SMTP Host</Label>
              <Input
                id="host"
                placeholder="smtp.gmail.com"
                value={formData.host}
                onChange={(e) => handleInputChange('host', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="port">Port</Label>
              <Input
                id="port"
                type="number"
                placeholder="587"
                value={formData.port}
                onChange={(e) => handleInputChange('port', e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="secure"
              checked={formData.secure}
              onCheckedChange={(checked) => handleInputChange('secure', checked)}
            />
            <Label htmlFor="secure">Use SSL (typically for port 465)</Label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="your.email@domain.com"
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter SMTP password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fromAddress">From Email Address</Label>
              <Input
                id="fromAddress"
                placeholder="noreply@yourdomain.com"
                value={formData.fromAddress}
                onChange={(e) => handleInputChange('fromAddress', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fromName">From Name (Optional)</Label>
              <Input
                id="fromName"
                placeholder="System Notifications"
                value={formData.fromName}
                onChange={(e) => handleInputChange('fromName', e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Configuration'}
            </Button>
            
            {smtpStatus?.configured && (
              <>
                <Button 
                  variant="outline" 
                  onClick={handleTestConnection} 
                  disabled={testing}
                >
                  {testing ? 'Testing...' : 'Test Connection'}
                </Button>
                
                <Button 
                  variant="destructive" 
                  onClick={handleClearConfig}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear Config
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Test Email */}
      {smtpStatus?.configured && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              Send Test Email
            </CardTitle>
            <CardDescription>
              Send a test email to verify your SMTP configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="test@example.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={handleSendTest} 
                disabled={sendingTest || !testEmail}
              >
                {sendingTest ? 'Sending...' : 'Send Test'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}