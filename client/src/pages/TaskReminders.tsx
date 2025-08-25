import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

import { Mail, Clock, AlertTriangle, Send, CheckCircle, XCircle, Users, Home, Settings, Eye, EyeOff, RefreshCw, Bell, Calendar, Target, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery } from '@tanstack/react-query';

interface Task {
  issueId: number;
  redmineId: number;
  subject: string;
  description: string;
  priority: string;
  dueDate: string | null;
  status: string;
  assignedUserId: number;
  employeeEmail: string;
  employeeName: string;
  projectName: string;
  lastReminderSent: string | null;
  reminderCount: number;
}

interface ReminderHistory {
  id: number;
  recipientEmail: string;
  subject: string;
  message: string;
  sentAt: string;
  status: string;
  senderName: string;
}

export function TaskReminders() {
  const [overdueTasks, setOverdueTasks] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState<Set<number>>(new Set());
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [taskStatus, setTaskStatus] = useState<Map<number, { type: 'success' | 'error'; text: string }>>(new Map());
  const [reminderHistory, setReminderHistory] = useState<ReminderHistory[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetchTasks();
    checkEmailStatus();
  }, []);

  const checkEmailStatus = async () => {
    try {
      const response = await fetch('/api/admin/email-system-status');
      if (response.ok) {
        const data = await response.json();
        setEmailConfigured(data.smtp?.configured && data.smtp?.connectionHealthy);
      } else {
        setEmailConfigured(false);
      }
    } catch (error) {
      setEmailConfigured(false);
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/tasks');
      if (response.ok) {
        const data = await response.json();
        setOverdueTasks(data.overdue || []);
        setAllTasks(data.all || []);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to fetch tasks' });
    } finally {
      setLoading(false);
    }
  };

  const isOverdue = (dueDate: string | null): boolean => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const formatDate = (date: string | null): string => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (date: string): string => {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const sendSingleReminder = async (issueId: number) => {
    setSending(prev => new Set(prev).add(issueId));

    try {
      const response = await fetch('/api/admin/send-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issueId })
      });

      const result = await response.json();
      if (result.success) {
        setTaskStatus(prev => new Map(prev).set(issueId, { 
          type: 'success', 
          text: `Reminder sent successfully to ${result.sentTo}!` 
        }));
        setTimeout(() => {
          setTaskStatus(prev => {
            const newMap = new Map(prev);
            newMap.delete(issueId);
            return newMap;
          });
        }, 4000);
        setOverdueTasks(prev => prev.map(task => 
          task.issueId === issueId 
            ? { ...task, reminderCount: (task.reminderCount || 0) + 1, lastReminderSent: new Date().toISOString() }
            : task
        ));
        setAllTasks(prev => prev.map(task => 
          task.issueId === issueId 
            ? { ...task, reminderCount: (task.reminderCount || 0) + 1, lastReminderSent: new Date().toISOString() }
            : task
        ));
      } else {
        let errorMessage = result.error || result.message || 'Failed to send reminder';
        
        // Provide helpful error messages for common issues
        if (errorMessage.includes('Email service not configured') || errorMessage.includes('SMTP')) {
          errorMessage = 'Email not configured. Go to Email Configuration page to set up Gmail SMTP first.';
        } else if (errorMessage.includes('Admin privileges required')) {
          errorMessage = 'Admin access required. Please log in with hr@infinitisoftware.net.';
        } else if (errorMessage.includes('Authentication required')) {
          errorMessage = 'Please log in to send task reminders.';
        }
        
        setTaskStatus(prev => new Map(prev).set(issueId, { 
          type: 'error', 
          text: errorMessage 
        }));
        setTimeout(() => {
          setTaskStatus(prev => {
            const newMap = new Map(prev);
            newMap.delete(issueId);
            return newMap;
          });
        }, 8000);
      }
    } catch (error) {
      setTaskStatus(prev => new Map(prev).set(issueId, { 
        type: 'error', 
        text: 'Failed to send reminder' 
      }));
      setTimeout(() => {
        setTaskStatus(prev => {
          const newMap = new Map(prev);
          newMap.delete(issueId);
          return newMap;
        });
      }, 6000);
    } finally {
      setSending(prev => {
        const newSet = new Set(prev);
        newSet.delete(issueId);
        return newSet;
      });
    }
  };

  const sendBulkReminders = async () => {
    if (selectedTasks.size === 0) return;

    setLoading(true);
    try {
      const response = await fetch('/api/admin/send-bulk-reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issueIds: Array.from(selectedTasks) })
      });

      const result = await response.json();
      setMessage({ 
        type: 'success', 
        text: `Sent ${result.totalSent} reminders successfully. ${result.totalFailed} failed.` 
      });
      setSelectedTasks(new Set());
      fetchTasks();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to send bulk reminders' });
    } finally {
      setLoading(false);
    }
  };

  const fetchReminderHistory = async (issueId: number) => {
    setHistoryLoading(true);
    try {
      const response = await fetch(`/api/admin/reminder-history/${issueId}`);
      if (response.ok) {
        const data = await response.json();
        setReminderHistory(data);
      }
    } catch (error) {
      console.error('Failed to fetch reminder history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const getPriorityColor = (priority: string): string => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'urgent': return 'bg-red-200 text-red-900';
      case 'low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const TaskCard = ({ task, showCheckbox = false }: { task: Task; showCheckbox?: boolean }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-6"
    >
      <Card className={`relative overflow-hidden border-2 border-slate-600/30 bg-gradient-to-br from-slate-800/50 to-slate-700/50 backdrop-blur-md hover:shadow-2xl transition-all duration-300 ${isOverdue(task.dueDate) ? 'border-red-400/50 bg-gradient-to-br from-red-900/20 to-red-800/20' : ''}`}>
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              {showCheckbox && (
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <Checkbox
                    checked={selectedTasks.has(task.issueId)}
                    onCheckedChange={(checked) => {
                      const newSelected = new Set(selectedTasks);
                      if (checked) {
                        newSelected.add(task.issueId);
                      } else {
                        newSelected.delete(task.issueId);
                      }
                      setSelectedTasks(newSelected);
                    }}
                    className="border-slate-400 data-[state=checked]:bg-blue-600"
                  />
                </motion.div>
              )}
              <div className="space-y-2">
                <CardTitle className="text-xl font-bold text-white">
                  #{task.redmineId} - {task.subject}
                </CardTitle>
                <CardDescription className="text-slate-300">
                  <div className="flex items-center gap-6 text-sm">
                    <span className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      {task.employeeName} ({task.employeeEmail})
                    </span>
                    <span className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      {task.projectName}
                    </span>
                  </div>
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isOverdue(task.dueDate) && (
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <Badge variant="destructive" className="flex items-center gap-1 bg-red-600/20 text-red-300 border-red-500/30">
                    <AlertTriangle className="h-3 w-3" />
                    Overdue
                  </Badge>
                </motion.div>
              )}
              <Badge className={`${getPriorityColor(task.priority)} border-0`}>
                {task.priority || 'Normal'}
              </Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-slate-700/30 border border-slate-600/30">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span className="text-xs font-medium text-slate-400">Due Date</span>
              </div>
              <div className={`font-semibold ${isOverdue(task.dueDate) ? 'text-red-400' : 'text-white'}`}>
                {formatDate(task.dueDate)}
              </div>
            </div>
            
            <div className="p-3 rounded-lg bg-slate-700/30 border border-slate-600/30">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="h-4 w-4 text-slate-400" />
                <span className="text-xs font-medium text-slate-400">Status</span>
              </div>
              <div className="font-semibold text-white">{task.status}</div>
            </div>
            
            <div className="p-3 rounded-lg bg-slate-700/30 border border-slate-600/30">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="h-4 w-4 text-slate-400" />
                <span className="text-xs font-medium text-slate-400">Last Reminder</span>
              </div>
              <div className="font-semibold text-white">{task.lastReminderSent ? formatDate(task.lastReminderSent) : 'Never'}</div>
            </div>
            
            <div className="p-3 rounded-lg bg-slate-700/30 border border-slate-600/30">
              <div className="flex items-center gap-2 mb-1">
                <Bell className="h-4 w-4 text-slate-400" />
                <span className="text-xs font-medium text-slate-400">Reminders</span>
              </div>
              <div className="font-semibold text-white">{task.reminderCount}</div>
            </div>
          </div>
          
          {taskStatus.has(task.issueId) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`p-4 rounded-xl border ${
                taskStatus.get(task.issueId)?.type === 'success' 
                  ? 'bg-green-900/20 border-green-400/30 text-green-100' 
                  : 'bg-red-900/20 border-red-400/30 text-red-100'
              }`}
            >
              <div className="flex items-center gap-3">
                {taskStatus.get(task.issueId)?.type === 'success' ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <XCircle className="h-5 w-5" />
                )}
                <span className="font-medium">
                  {taskStatus.get(task.issueId)?.text}
                </span>
              </div>
            </motion.div>
          )}
          
          <div className="flex items-center justify-between pt-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  onClick={() => fetchReminderHistory(task.issueId)}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2 bg-slate-700/50 border-slate-600 text-slate-300 hover:bg-slate-600/50"
                >
                  <Eye className="h-4 w-4" />
                  View History
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 border-slate-600 text-white max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Reminder History - Task #{task.redmineId}</DialogTitle>
                  <DialogDescription className="text-slate-300">
                    Previous reminder emails sent for this task
                  </DialogDescription>
                </DialogHeader>
                <div className="max-h-96 overflow-y-auto">
                  {historyLoading ? (
                    <div className="text-center py-4">Loading history...</div>
                  ) : reminderHistory.length === 0 ? (
                    <div className="text-center py-4 text-slate-400">No reminders sent yet</div>
                  ) : (
                    <div className="space-y-3">
                      {reminderHistory.map((item) => (
                        <div key={item.id} className="p-3 bg-slate-700 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-white">{item.subject}</h4>
                            <div className="flex items-center gap-2">
                              {item.status === 'sent' ? (
                                <CheckCircle className="h-4 w-4 text-green-400" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-400" />
                              )}
                              <Badge variant={item.status === 'sent' ? 'default' : 'destructive'}>
                                {item.status}
                              </Badge>
                            </div>
                          </div>
                          <div className="text-sm text-slate-300 space-y-1">
                            <div>To: {item.recipientEmail}</div>
                            <div>By: {item.senderName}</div>
                            <div>Sent: {formatDateTime(item.sentAt)}</div>
                            <div className="mt-2">Message: {item.message}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>

            <Button
              onClick={() => sendSingleReminder(task.issueId)}
              disabled={sending.has(task.issueId)}
              size="sm"
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg"
            >
              <Mail className="h-4 w-4" />
              {sending.has(task.issueId) ? 'Sending...' : 'Send Reminder'}
            </Button>
          </div>
        </CardContent>
        
        {/* Animated background element */}
        <div className="absolute top-0 right-0 w-32 h-32 opacity-5">
          <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500 to-purple-600 blur-2xl animate-pulse"></div>
        </div>
      </Card>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-700"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-blue-500/3 to-purple-500/3 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 p-6 space-y-8">
        {/* Enhanced Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-between"
        >
          <div className="space-y-2">
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex items-center space-x-4"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                <Bell className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                  Task Reminders
                </h1>
                <p className="text-slate-400 text-lg">
                  Intelligent task management and automated reminder system
                </p>
              </div>
            </motion.div>
          </div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Button
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-2 bg-gradient-to-r from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 text-white border border-slate-500/30 shadow-lg hover:shadow-xl transition-all duration-300"
              variant="outline"
            >
              <Home className="h-4 w-4" />
              Dashboard
            </Button>
          </motion.div>
        </motion.div>

        {/* Email Configuration Status */}
        {emailConfigured === false && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Alert className="border-yellow-400/30 bg-yellow-900/20 text-yellow-100">
              <Settings className="h-4 w-4" />
              <AlertDescription className="text-white">
                <div className="flex items-center justify-between">
                  <span>
                    Email service not configured. Task reminders require Gmail SMTP setup to function properly.
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = '/email-config'}
                    className="ml-4 bg-yellow-600/20 border-yellow-500/30 text-yellow-100 hover:bg-yellow-600/30"
                  >
                    Configure Email
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Alert className={message.type === 'error' ? 'border-red-400/30 bg-red-900/20 text-red-100' : 'border-green-400/30 bg-green-900/20 text-green-100'}>
              <AlertDescription className="text-white">{message.text}</AlertDescription>
            </Alert>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <Tabs defaultValue="overdue" className="w-full">
            <TabsList className="bg-slate-800/50 border border-slate-600/30 backdrop-blur-md p-1">
              <TabsTrigger 
                value="overdue" 
                className="flex items-center gap-2 text-slate-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-600 data-[state=active]:text-white transition-all duration-300"
              >
                <AlertTriangle className="h-4 w-4" />
                Overdue Tasks ({overdueTasks.length})
              </TabsTrigger>
              <TabsTrigger 
                value="all" 
                className="flex items-center gap-2 text-slate-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all duration-300"
              >
                <Users className="h-4 w-4" />
                All Assigned Tasks ({allTasks.length})
              </TabsTrigger>
              <TabsTrigger 
                value="smtp-config" 
                className="flex items-center gap-2 text-slate-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-emerald-600 data-[state=active]:text-white transition-all duration-300"
              >
                <Settings className="h-4 w-4" />
                Email Configuration
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overdue" className="space-y-6 mt-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-2 border-red-500/30 bg-gradient-to-br from-red-900/20 to-orange-900/20 backdrop-blur-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-red-400">
                      <AlertTriangle className="h-6 w-6" />
                      Overdue Tasks Requiring Attention
                    </CardTitle>
                    <CardDescription className="text-slate-300">
                      These tasks are past their due date and need immediate follow-up
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>

              {loading ? (
                <div className="text-center py-8">
                  <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-slate-400" />
                  <div className="text-slate-300">Loading overdue tasks...</div>
                </div>
              ) : overdueTasks.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card className="border-2 border-green-500/30 bg-gradient-to-br from-green-900/20 to-emerald-900/20 backdrop-blur-md">
                    <CardContent className="text-center py-12">
                      <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold text-white mb-2">No overdue tasks!</h3>
                      <p className="text-slate-300">All tasks are on track and within their deadlines.</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  {overdueTasks.map((task, index) => (
                    <motion.div
                      key={task.issueId}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <TaskCard task={task} />
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="all" className="space-y-6 mt-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-2 border-blue-500/30 bg-gradient-to-br from-blue-900/20 to-purple-900/20 backdrop-blur-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-3 text-blue-400">
                          <Users className="h-6 w-6" />
                          All Assigned Tasks
                        </CardTitle>
                        <CardDescription className="text-slate-300">
                          Manage reminders for all active tasks assigned to employees
                        </CardDescription>
                      </div>
                      {selectedTasks.size > 0 && (
                        <Button
                          onClick={sendBulkReminders}
                          disabled={loading}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Send {selectedTasks.size} Reminders
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                </Card>
              </motion.div>

              {loading ? (
                <div className="text-center py-8">
                  <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-slate-400" />
                  <div className="text-slate-300">Loading all tasks...</div>
                </div>
              ) : allTasks.length === 0 ? (
                <Card className="border-2 border-slate-600/30 bg-slate-800/50 backdrop-blur-md">
                  <CardContent className="text-center py-12">
                    <Users className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-white mb-2">No tasks found</h3>
                    <p className="text-slate-300">No assigned tasks are currently available.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {allTasks.map((task, index) => (
                    <motion.div
                      key={task.issueId}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <TaskCard task={task} showCheckbox={true} />
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="smtp-config" className="space-y-6 mt-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-2 border-green-500/30 bg-gradient-to-br from-green-900/20 to-emerald-900/20 backdrop-blur-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-green-400">
                      <Settings className="h-6 w-6" />
                      Email Configuration
                    </CardTitle>
                    <CardDescription className="text-slate-300">
                      Configure SMTP settings for sending task reminder emails
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center py-8">
                    <Mail className="h-16 w-16 text-green-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">Email Service Ready</h3>
                    <p className="text-slate-300">Gmail SMTP is configured and operational</p>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}