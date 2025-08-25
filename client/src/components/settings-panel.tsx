import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, CheckCircle, Database, RefreshCw, Server, Key, Clock, Mail, Bot, Settings, Eye, EyeOff } from "lucide-react";

interface SettingsPanelProps {
  onRefreshData: () => void;
}

interface SMTPConfig {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  password: string;
  fromAddress: string;
  fromName: string;
}

function SMTPConfigForm() {
  const [config, setConfig] = useState<SMTPConfig>({
    host: '',
    port: 465,
    secure: true,
    username: '',
    password: '',
    fromAddress: '',
    fromName: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load current SMTP configuration
  const { data: smtpConfig } = useQuery({
    queryKey: ['/api/admin/smtp-config'],
    queryFn: async () => {
      const response = await fetch('/api/admin/smtp-config', {
        credentials: 'include',
      });
      if (response.ok) {
        return response.json();
      }
      return null;
    },
  });

  useEffect(() => {
    if (smtpConfig?.config) {
      setConfig(prev => ({
        ...prev,
        ...smtpConfig.config,
        password: '' // Don't show password for security
      }));
    }
  }, [smtpConfig]);

  const handleTestConnection = async () => {
    setIsLoading(true);
    setTestResult(null);
    
    try {
      const response = await fetch('/api/admin/smtp-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(config),
      });
      
      const result = await response.json();
      setTestResult(result);
    } catch (error) {
      setTestResult({ success: false, message: 'Failed to test connection' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/admin/smtp-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(config),
      });
      
      if (response.ok) {
        setTestResult({ success: true, message: 'SMTP configuration saved successfully' });
      } else {
        const error = await response.json();
        setTestResult({ success: false, message: error.error || 'Failed to save configuration' });
      }
    } catch (error) {
      setTestResult({ success: false, message: 'Failed to save configuration' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendTestEmail = async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/admin/smtp-test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...config, testEmail: config.fromAddress }),
      });
      
      const result = await response.json();
      setTestResult(result);
    } catch (error) {
      setTestResult({ success: false, message: 'Failed to send test email' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="smtp-host">SMTP Host</Label>
          <Input
            id="smtp-host"
            placeholder="smtp.gmail.com"
            value={config.host}
            onChange={(e) => setConfig(prev => ({ ...prev, host: e.target.value }))}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="smtp-port">Port</Label>
          <Input
            id="smtp-port"
            type="number"
            placeholder="465"
            value={config.port}
            onChange={(e) => setConfig(prev => ({ ...prev, port: parseInt(e.target.value) || 465 }))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Security</Label>
        <Select
          value={config.secure ? "true" : "false"}
          onValueChange={(value) => setConfig(prev => ({ ...prev, secure: value === "true" }))}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="false">STARTTLS (Port 587)</SelectItem>
            <SelectItem value="true">SSL/TLS (Port 465)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="smtp-username">Username</Label>
          <Input
            id="smtp-username"
            placeholder="your-email@gmail.com"
            value={config.username}
            onChange={(e) => setConfig(prev => ({ ...prev, username: e.target.value }))}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="smtp-password">Password</Label>
          <div className="relative">
            <Input
              id="smtp-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password or app password"
              value={config.password}
              onChange={(e) => setConfig(prev => ({ ...prev, password: e.target.value }))}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="smtp-from-email">From Email Address</Label>
          <Input
            id="smtp-from-email"
            placeholder="noreply@yourcompany.com"
            value={config.fromAddress}
            onChange={(e) => setConfig(prev => ({ ...prev, fromAddress: e.target.value }))}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="smtp-from-name">From Name</Label>
          <Input
            id="smtp-from-name"
            placeholder="Task Reminder System"
            value={config.fromName}
            onChange={(e) => setConfig(prev => ({ ...prev, fromName: e.target.value }))}
          />
        </div>
      </div>

      {testResult && (
        <Alert className={testResult.success ? 'bg-green-900/20 border-green-600' : 'bg-red-900/20 border-red-600'}>
          {testResult.success ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <AlertDescription>{testResult.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex gap-3">
        <Button
          onClick={handleTestConnection}
          disabled={isLoading || !config.host || !config.username || !config.password}
          variant="outline"
        >
          {isLoading ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Testing...
            </>
          ) : (
            'Test Connection'
          )}
        </Button>
        
        <Button
          onClick={handleSendTestEmail}
          disabled={isLoading || !config.host || !config.username || !config.password || !config.fromAddress}
          variant="outline"
        >
          Send Test Email
        </Button>
        
        <Button
          onClick={handleSaveConfig}
          disabled={isLoading || !config.host || !config.username || !config.password}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {isLoading ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Configuration'
          )}
        </Button>
      </div>

      <Alert>
        <Mail className="h-4 w-4" />
        <AlertDescription>
          <strong>Note:</strong> For Gmail, use an App Password instead of your regular password. 
          Go to Google Account Settings → Security → 2-Step Verification → App passwords to generate one.
        </AlertDescription>
      </Alert>
    </div>
  );
}

export default function SettingsPanel({ onRefreshData }: SettingsPanelProps) {
  const [syncInProgress, setSyncInProgress] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [apiConfigs, setApiConfigs] = useState({
    redmine: { url: '', apiKey: '', testStatus: null as boolean | null },
    gemini: { apiKey: '', testStatus: null as boolean | null },
    email: { clientId: '', clientSecret: '', testStatus: null as boolean | null }
  });
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const queryClient = useQueryClient();

  // Get Redmine configuration status
  const { data: redmineStatus, refetch: refetchStatus } = useQuery({
    queryKey: ['/api/redmine/status'],
    queryFn: async () => {
      const response = await fetch('/api/redmine/status');
      return response.json();
    },
    refetchInterval: 5000, // Check every 5 seconds
  });

  // Get current API configuration
  const { data: currentConfig, refetch: refetchConfig } = useQuery({
    queryKey: ['/api/settings/current-config'],
    queryFn: async () => {
      const response = await fetch('/api/settings/current-config');
      return response.json();
    }
  });

  // Update local state when config loads
  useEffect(() => {
    if (currentConfig) {
      setApiConfigs(prev => ({
        redmine: { 
          url: currentConfig.redmine?.url || '', 
          apiKey: '', // Don't populate password fields for security
          testStatus: currentConfig.redmine?.connected ? true : null 
        },
        gemini: { 
          apiKey: '', // Don't populate password fields for security
          testStatus: currentConfig.gemini?.connected ? true : null 
        },
        email: { 
          clientId: '', // Don't populate password fields for security
          clientSecret: '', // Don't populate password fields for security
          testStatus: null 
        }
      }));
    }
  }, [currentConfig]);

  // API Configuration mutations
  const saveApiConfigMutation = useMutation({
    mutationFn: async (config: any) => {
      const response = await fetch('/api/settings/api-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      if (!response.ok) throw new Error('Failed to save configuration');
      return response.json();
    },
    onSuccess: () => {
      setSaveStatus('Configuration saved successfully');
      setTimeout(() => setSaveStatus(null), 3000);
      queryClient.invalidateQueries({ queryKey: ['/api/redmine/status'] });
    },
    onError: () => {
      setSaveStatus('Failed to save configuration');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  });

  const testApiConnectionMutation = useMutation({
    mutationFn: async ({ service, config }: { service: string, config: any }) => {
      const response = await fetch(`/api/settings/test-${service}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      if (!response.ok) throw new Error('Connection test failed');
      return response.json();
    },
    onSuccess: (data, variables) => {
      setApiConfigs(prev => ({
        ...prev,
        [variables.service]: { ...prev[variables.service as keyof typeof prev], testStatus: true }
      }));
    },
    onError: (error, variables) => {
      setApiConfigs(prev => ({
        ...prev,
        [variables.service]: { ...prev[variables.service as keyof typeof prev], testStatus: false }
      }));
    }
  });

  const handleSyncData = async () => {
    setSyncInProgress(true);
    try {
      const response = await fetch('/api/redmine/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          syncType: 'all', 
          days: 180,
          clearExisting: true 
        })
      });
      
      if (response.ok) {
        setLastSyncTime(new Date().toLocaleString());
        await onRefreshData();
        await refetchStatus();
      }
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setSyncInProgress(false);
    }
  };

  const handleTestConnection = (service: string) => {
    const config = apiConfigs[service as keyof typeof apiConfigs];
    testApiConnectionMutation.mutate({ service, config });
  };

  const handleSaveConfiguration = () => {
    saveApiConfigMutation.mutate(apiConfigs);
  };

  const togglePasswordVisibility = (field: string) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold">Settings & Configuration</h1>
        <p className="text-slate-400 mt-2">Configure API integrations, authentication, and application preferences.</p>
      </div>

      {saveStatus && (
        <Alert className={saveStatus.includes('success') ? 'bg-green-900/20 border-green-600' : 'bg-red-900/20 border-red-600'}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{saveStatus}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="api-config" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="api-config" className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            API Configuration
          </TabsTrigger>
          <TabsTrigger value="email-config" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email Setup
          </TabsTrigger>
          <TabsTrigger value="sync" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Data Sync
          </TabsTrigger>
          <TabsTrigger value="preferences" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Preferences
          </TabsTrigger>
          <TabsTrigger value="status" className="flex items-center gap-2">
            <Server className="h-4 w-4" />
            Status
          </TabsTrigger>
        </TabsList>

        <TabsContent value="api-config" className="space-y-6">
          {/* Redmine API Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5 text-red-500" />
                Redmine API Configuration
              </CardTitle>
              <CardDescription>
                Configure your Redmine server connection for project and time tracking data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="redmine-url">Redmine Server URL</Label>
                  <Input
                    id="redmine-url"
                    placeholder="https://your-redmine-server.com"
                    value={apiConfigs.redmine.url}
                    onChange={(e) => setApiConfigs(prev => ({
                      ...prev,
                      redmine: { ...prev.redmine, url: e.target.value, testStatus: null }
                    }))}
                  />
                  <p className="text-xs text-slate-400">Full URL to your Redmine installation</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="redmine-api-key">API Key</Label>
                  <div className="relative">
                    <Input
                      id="redmine-api-key"
                      type={showPasswords.redmineApiKey ? "text" : "password"}
                      placeholder="Enter your Redmine API key"
                      value={apiConfigs.redmine.apiKey}
                      onChange={(e) => setApiConfigs(prev => ({
                        ...prev,
                        redmine: { ...prev.redmine, apiKey: e.target.value, testStatus: null }
                      }))}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => togglePasswordVisibility('redmineApiKey')}
                    >
                      {showPasswords.redmineApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-slate-400">Found in My Account → API access key</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => handleTestConnection('redmine')}
                  disabled={!apiConfigs.redmine.url || !apiConfigs.redmine.apiKey || testApiConnectionMutation.isPending}
                  variant="outline"
                  size="sm"
                >
                  {testApiConnectionMutation.isPending ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    'Test Connection'
                  )}
                </Button>
                {apiConfigs.redmine.testStatus === true && (
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm">Connection successful</span>
                  </div>
                )}
                {apiConfigs.redmine.testStatus === false && (
                  <div className="flex items-center gap-2 text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm">Connection failed</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Gemini AI Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-blue-500" />
                Gemini AI Configuration
              </CardTitle>
              <CardDescription>
                Configure Google Gemini API for AI-powered analytics and insights
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="gemini-api-key">Gemini API Key</Label>
                <div className="relative">
                  <Input
                    id="gemini-api-key"
                    type={showPasswords.geminiApiKey ? "text" : "password"}
                    placeholder="Enter your Gemini API key"
                    value={apiConfigs.gemini.apiKey}
                    onChange={(e) => setApiConfigs(prev => ({
                      ...prev,
                      gemini: { ...prev.gemini, apiKey: e.target.value, testStatus: null }
                    }))}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => togglePasswordVisibility('geminiApiKey')}
                  >
                    {showPasswords.geminiApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-slate-400">Get your API key from Google AI Studio</p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => handleTestConnection('gemini')}
                  disabled={!apiConfigs.gemini.apiKey || testApiConnectionMutation.isPending}
                  variant="outline"
                  size="sm"
                >
                  {testApiConnectionMutation.isPending ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    'Test Connection'
                  )}
                </Button>
                {apiConfigs.gemini.testStatus === true && (
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm">API key valid</span>
                  </div>
                )}
                {apiConfigs.gemini.testStatus === false && (
                  <div className="flex items-center gap-2 text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm">Invalid API key</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Email Service Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-green-500" />
                Email Service Configuration
              </CardTitle>
              <CardDescription>
                Configure email service for notifications and report sharing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email-client-id">Client ID</Label>
                  <div className="relative">
                    <Input
                      id="email-client-id"
                      type={showPasswords.emailClientId ? "text" : "password"}
                      placeholder="Enter OAuth Client ID"
                      value={apiConfigs.email.clientId}
                      onChange={(e) => setApiConfigs(prev => ({
                        ...prev,
                        email: { ...prev.email, clientId: e.target.value, testStatus: null }
                      }))}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => togglePasswordVisibility('emailClientId')}
                    >
                      {showPasswords.emailClientId ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email-client-secret">Client Secret</Label>
                  <div className="relative">
                    <Input
                      id="email-client-secret"
                      type={showPasswords.emailClientSecret ? "text" : "password"}
                      placeholder="Enter OAuth Client Secret"
                      value={apiConfigs.email.clientSecret}
                      onChange={(e) => setApiConfigs(prev => ({
                        ...prev,
                        email: { ...prev.email, clientSecret: e.target.value, testStatus: null }
                      }))}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => togglePasswordVisibility('emailClientSecret')}
                    >
                      {showPasswords.emailClientSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => handleTestConnection('email')}
                  disabled={!apiConfigs.email.clientId || !apiConfigs.email.clientSecret || testApiConnectionMutation.isPending}
                  variant="outline"
                  size="sm"
                >
                  {testApiConnectionMutation.isPending ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    'Test Configuration'
                  )}
                </Button>
                {apiConfigs.email.testStatus === true && (
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm">Configuration valid</span>
                  </div>
                )}
                {apiConfigs.email.testStatus === false && (
                  <div className="flex items-center gap-2 text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm">Configuration invalid</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button 
              onClick={handleSaveConfiguration}
              disabled={saveApiConfigMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {saveApiConfigMutation.isPending ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save All Configurations'
              )}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="email-config" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-blue-500" />
                SMTP Configuration
              </CardTitle>
              <CardDescription>
                Configure your custom SMTP server for email notifications and reminders
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SMTPConfigForm />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sync" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                Data Synchronization
              </CardTitle>
              <CardDescription>
                Manage data synchronization with your Redmine instance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Full Data Sync</p>
                  <p className="text-sm text-slate-400">
                    Synchronize all projects, users, activities, and time entries from Redmine
                  </p>
                  {lastSyncTime && (
                    <p className="text-xs text-green-400 mt-1">
                      Last synced: {lastSyncTime}
                    </p>
                  )}
                </div>
                <Button 
                  onClick={handleSyncData}
                  disabled={syncInProgress || !redmineStatus?.configured}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {syncInProgress ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Syncing...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Sync Now
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Application Preferences</CardTitle>
              <CardDescription>
                Customize your dashboard and analytics experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Real-time Updates</p>
                    <p className="text-sm text-slate-400">Automatically refresh data every 30 seconds</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Advanced Analytics</p>
                    <p className="text-sm text-slate-400">Enable AI-powered insights and recommendations</p>
                  </div>
                  <Switch defaultChecked={redmineStatus?.aiConfigured} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="status" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                System Status
              </CardTitle>
              <CardDescription>
                Current connection status and system information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  {redmineStatus?.configured ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  )}
                  <div>
                    <p className="font-medium">Redmine</p>
                    <p className="text-xs text-slate-400">
                      {redmineStatus?.configured ? 'Connected' : 'Not Connected'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  {redmineStatus?.aiConfigured ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                  )}
                  <div>
                    <p className="font-medium">Gemini AI</p>
                    <p className="text-xs text-slate-400">
                      {redmineStatus?.aiConfigured ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Database className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium">Database</p>
                    <p className="text-xs text-slate-400">Connected</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}