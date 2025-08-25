import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { Download, Calendar, Filter, TrendingUp, Clock, Users, Target, AlertCircle, CheckCircle } from "lucide-react";

interface AdvancedAnalyticsDashboardProps {
  filters: {
    userId: string;
    projectId: string;
    activityId: string;
    startDate: string;
    endDate: string;
    month: string;
    year: string;
  };
}

interface TimeDistributionData {
  date: string;
  hours: number;
  productivity: number;
  efficiency: number;
}

interface ProjectEfficiencyData {
  projectName: string;
  totalHours: number;
  avgSessionLength: number;
  efficiency: number;
  completionRate: number;
}

export default function AdvancedAnalyticsDashboard({ filters }: AdvancedAnalyticsDashboardProps) {
  const [viewMode, setViewMode] = useState<'summary' | 'detailed' | 'comparative'>('summary');
  const [exportFormat, setExportFormat] = useState<'csv' | 'json' | 'pdf'>('csv');

  // Fetch comprehensive analytics data
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/analytics/metrics", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all') params.set(key, value);
      });
      const response = await fetch(`/api/analytics/metrics?${params}`);
      return response.json();
    },
  });

  const { data: timeEntries, isLoading: entriesLoading } = useQuery({
    queryKey: ["/api/time-entries", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all') params.set(key, value);
      });
      const response = await fetch(`/api/time-entries?${params}`);
      return response.json();
    },
  });

  const { data: projectHours, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/analytics/project-hours", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all') params.set(key, value);
      });
      const response = await fetch(`/api/analytics/project-hours?${params}`);
      return response.json();
    },
  });

  const { data: activityBreakdown, isLoading: activityLoading } = useQuery({
    queryKey: ["/api/analytics/activity-breakdown", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all') params.set(key, value);
      });
      const response = await fetch(`/api/analytics/activity-breakdown?${params}`);
      return response.json();
    },
  });

  const isLoading = metricsLoading || entriesLoading || projectsLoading || activityLoading;

  // Process time distribution data
  const timeDistributionData: TimeDistributionData[] = timeEntries ? 
    Object.entries(
      timeEntries.reduce((acc: Record<string, any>, entry: any) => {
        const date = new Date(entry.date).toLocaleDateString();
        if (!acc[date]) {
          acc[date] = { date, hours: 0, entries: 0 };
        }
        acc[date].hours += parseFloat(entry.hours);
        acc[date].entries += 1;
        return acc;
      }, {})
    ).map(([date, data]: [string, any]) => ({
      date,
      hours: Math.round(data.hours * 100) / 100,
      productivity: Math.min(100, (data.hours / 8) * 100),
      efficiency: Math.min(100, (data.entries / data.hours) * 50)
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    : [];

  // Process project efficiency data
  const projectEfficiencyData: ProjectEfficiencyData[] = projectHours?.projects ? 
    projectHours.projects.slice(0, 10).map((project: any) => {
      const projectEntries = timeEntries?.filter((entry: any) => entry.projectId === project.id) || [];
      const avgSessionLength = projectEntries.length > 0 ? 
        projectEntries.reduce((sum: number, entry: any) => sum + parseFloat(entry.hours), 0) / projectEntries.length : 0;
      
      return {
        projectName: project.name.length > 20 ? project.name.substring(0, 20) + '...' : project.name,
        totalHours: project.hours,
        avgSessionLength: Math.round(avgSessionLength * 100) / 100,
        efficiency: Math.min(100, (project.hours / (projectEntries.length * 2)) * 100),
        completionRate: Math.min(100, (projectEntries.length / project.hours) * 20)
      };
    }) : [];

  // Calculate advanced KPIs
  const advancedKPIs = {
    focusIndex: timeDistributionData.length > 0 ? 
      Math.round(timeDistributionData.reduce((sum, day) => sum + day.efficiency, 0) / timeDistributionData.length) : 0,
    consistencyScore: timeDistributionData.length > 0 ? 
      Math.round(100 - (Math.abs(metrics?.avgDailyHours - 8) / 8) * 100) : 0,
    projectDiversity: projectHours?.projects?.length || 0,
    burnoutRisk: (metrics?.overworkedDaysPercentage || 0) > 40 ? 'High' : 
                 (metrics?.overworkedDaysPercentage || 0) > 20 ? 'Medium' : 'Low'
  };

  // Export functionality
  const exportData = async () => {
    const exportPayload = {
      metrics,
      timeEntries,
      projectHours,
      activityBreakdown,
      advancedKPIs,
      filters,
      exportedAt: new Date().toISOString()
    };

    if (exportFormat === 'json') {
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `redmine-analytics-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (exportFormat === 'csv') {
      const csvData = timeEntries?.map((entry: any) => ({
        Date: new Date(entry.date).toLocaleDateString(),
        User: entry.user?.fullName || 'Unknown',
        Project: entry.project?.name || 'Unknown',
        Activity: entry.activity?.name || 'Unknown',
        Hours: entry.hours,
        Description: entry.description
      })) || [];
      
      const csvContent = [
        Object.keys(csvData[0] || {}).join(','),
        ...csvData.map((row: any) => Object.values(row).map(val => `"${val}"`).join(','))
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `redmine-time-entries-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse bg-slate-800">
              <CardContent className="p-6">
                <div className="h-16 bg-slate-700 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Advanced KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">Focus Index</p>
                <p className="text-2xl font-bold text-white">{advancedKPIs.focusIndex}%</p>
              </div>
              <Target className="h-8 w-8 text-blue-400" />
            </div>
            <Progress value={advancedKPIs.focusIndex} className="mt-2" />
            <p className="text-xs text-slate-500 mt-1">Work concentration level</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">Consistency Score</p>
                <p className="text-2xl font-bold text-white">{advancedKPIs.consistencyScore}%</p>
              </div>
              <Clock className="h-8 w-8 text-green-400" />
            </div>
            <Progress value={advancedKPIs.consistencyScore} className="mt-2" />
            <p className="text-xs text-slate-500 mt-1">Work schedule regularity</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">Project Diversity</p>
                <p className="text-2xl font-bold text-white">{advancedKPIs.projectDiversity}</p>
              </div>
              <Users className="h-8 w-8 text-purple-400" />
            </div>
            <p className="text-xs text-slate-500 mt-2">Active projects count</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">Burnout Risk</p>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant={advancedKPIs.burnoutRisk === 'High' ? 'destructive' : 
                            advancedKPIs.burnoutRisk === 'Medium' ? 'default' : 'outline'}
                  >
                    {advancedKPIs.burnoutRisk}
                  </Badge>
                </div>
              </div>
              {advancedKPIs.burnoutRisk === 'High' ? 
                <AlertCircle className="h-8 w-8 text-red-400" /> :
                <CheckCircle className="h-8 w-8 text-green-400" />
              }
            </div>
            <p className="text-xs text-slate-500 mt-2">Based on overwork patterns</p>
          </CardContent>
        </Card>
      </div>

      {/* View Mode Selector and Export */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'summary' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('summary')}
            className="bg-slate-700 border-slate-600"
          >
            Summary
          </Button>
          <Button
            variant={viewMode === 'detailed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('detailed')}
            className="bg-slate-700 border-slate-600"
          >
            Detailed
          </Button>
          <Button
            variant={viewMode === 'comparative' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('comparative')}
            className="bg-slate-700 border-slate-600"
          >
            Comparative
          </Button>
        </div>

        <div className="flex gap-2 items-center">
          <Select value={exportFormat} onValueChange={(value: 'csv' | 'json' | 'pdf') => setExportFormat(value)}>
            <SelectTrigger className="w-24 bg-slate-700 border-slate-600">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csv">CSV</SelectItem>
              <SelectItem value="json">JSON</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportData} size="sm" className="bg-blue-600 hover:bg-blue-700">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Dynamic Content Based on View Mode */}
      {viewMode === 'summary' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200">Daily Time Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timeDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                    labelStyle={{ color: '#F3F4F6' }}
                  />
                  <Line type="monotone" dataKey="hours" stroke="#3B82F6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200">Project Efficiency</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={projectEfficiencyData.slice(0, 6)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="projectName" stroke="#9CA3AF" angle={-45} textAnchor="end" height={80} />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                    labelStyle={{ color: '#F3F4F6' }}
                  />
                  <Bar dataKey="efficiency" fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {viewMode === 'detailed' && (
        <div className="space-y-6">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200">Detailed Project Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projectEfficiencyData.map((project, index) => (
                  <div key={index} className="border-b border-slate-700 pb-4 last:border-b-0">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium text-white">{project.projectName}</h4>
                      <Badge variant="outline">{project.totalHours}h total</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-slate-400">Avg Session</p>
                        <p className="text-white">{project.avgSessionLength}h</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Efficiency</p>
                        <p className="text-white">{project.efficiency}%</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Completion Rate</p>
                        <p className="text-white">{project.completionRate}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {viewMode === 'comparative' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200">Productivity Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timeDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                    labelStyle={{ color: '#F3F4F6' }}
                  />
                  <Line type="monotone" dataKey="productivity" stroke="#F59E0B" strokeWidth={2} name="Productivity" />
                  <Line type="monotone" dataKey="efficiency" stroke="#EF4444" strokeWidth={2} name="Efficiency" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-200">Activity Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={activityBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    dataKey="hours"
                    label={({ category, percentage }) => `${category}: ${percentage}%`}
                  >
                    {activityBreakdown?.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={`hsl(${index * 45}, 70%, 60%)`} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                    labelStyle={{ color: '#F3F4F6' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}