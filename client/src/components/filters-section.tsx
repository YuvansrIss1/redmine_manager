import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Filter, Table, Users, Brain, RefreshCw, Settings, Layers, Target, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import DataViewTab from "@/components/data-view-tab";
import TeamAnalysisTab from "@/components/team-analysis-tab";
import AiAnalysisTab from "@/components/ai-analysis-tab";
import FilterValidation from "@/components/filter-validation";
import type { User, Project, Activity } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface FiltersSectionProps {
  filters: {
    userId: string;
    projectId: string;
    activityId: string;
    startDate: string;
    endDate: string;
    month: string;
    year: string;
  };
  onFiltersChange: (filters: Partial<FiltersSectionProps['filters']>) => void;
}

export default function FiltersSection({ filters, onFiltersChange }: FiltersSectionProps) {
  const [activeTab, setActiveTab] = useState<'data' | 'team' | 'ai' | null>(null);
  const queryClient = useQueryClient();

  // Sync mutation
  const syncMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/redmine/sync', {
        method: 'POST',
        body: JSON.stringify({ 
          syncType: 'all', 
          days: 180,
          clearExisting: true 
        }),
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Sync failed');
      return response.json();
    },
    onSuccess: () => {
      // Invalidate all queries to refetch data
      queryClient.invalidateQueries();
    }
  });

  // Check sync status
  const { data: syncStatus } = useQuery<any>({
    queryKey: ['/api/redmine/status'],
    refetchInterval: 30000, // Check every 30 seconds
  });

  // Get users with time entries to show only active team members
  const { data: timeEntries } = useQuery<any[]>({
    queryKey: ['/api/time-entries'],
    enabled: true
  });

  const { data: users, isLoading: usersLoading } = useQuery<any[]>({
    queryKey: ['/api/redmine-data/users'],
    select: (data) => {
      const allUsers = data?.map(user => ({
        id: user.id,
        username: user.login,
        fullName: `${user.firstname} ${user.lastname}`,
        email: user.mail
      })) || [];
      
      // Get unique user IDs from time entries
      const activeUserIds = new Set(timeEntries?.map(entry => entry.userId) || []);
      
      // Show all users but prioritize those with time entries
      return allUsers.sort((a, b) => {
        const aHasEntries = activeUserIds.has(a.id);
        const bHasEntries = activeUserIds.has(b.id);
        if (aHasEntries && !bHasEntries) return -1;
        if (!aHasEntries && bHasEntries) return 1;
        return a.fullName.localeCompare(b.fullName);
      });
    }
  });

  const { data: projects, isLoading: projectsLoading } = useQuery<any[]>({
    queryKey: ['/api/redmine-data/projects'],
    select: (data) => data?.map(project => ({
      id: project.id,
      name: project.name,
      description: project.description
    })) || []
  });

  const { data: activities, isLoading: activitiesLoading } = useQuery<any[]>({
    queryKey: ['/api/redmine-data/activities'],
    select: (data) => data?.map(activity => ({
      id: activity.id,
      name: activity.name
    })) || []
  });

  const tabs = [
    { id: 'data', label: 'Data View', icon: Table },
    { id: 'team', label: 'Team Analysis', icon: Users },
    { id: 'ai', label: 'AI Analysis', icon: Brain },
  ];

  return (
    <Card className="bg-slate-800 rounded-xl border border-slate-700">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Filter className="text-gray-400 mr-3" />
            <h2 className="text-xl font-semibold">Filters</h2>
            {syncStatus && (
              <Badge 
                variant={syncStatus.configured ? "default" : "destructive"} 
                className="ml-3"
              >
                {syncStatus.configured ? "Redmine Connected" : "Not Connected"}
              </Badge>
            )}
            <div className="ml-4 flex items-center gap-2">
              <FilterValidation filters={filters} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                onFiltersChange({
                  userId: 'all',
                  projectId: 'all',
                  activityId: 'all',
                  startDate: '',
                  endDate: '',
                  month: 'all',
                  year: 'all'
                });
              }}
              variant="outline"
              size="sm"
              className="bg-red-900 border-red-700 hover:bg-red-800 text-red-100"
            >
              Clear All Filters
            </Button>
            <Button
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              variant="outline"
              size="sm"
              className="bg-slate-700 border-slate-600 hover:bg-slate-600"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
              {syncMutation.isPending ? 'Syncing...' : 'Sync Data'}
            </Button>
          </div>
        </div>
        {/* Main Filters Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Team Member</label>
            {usersLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select value={filters.userId} onValueChange={(value) => onFiltersChange({ userId: value })}>
                <SelectTrigger className="w-full bg-slate-700 border-slate-600">
                  <SelectValue placeholder="All team members" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All team members</SelectItem>
                  {users?.map((user) => {
                    const hasEntries = timeEntries?.some(entry => entry.userId === user.id);
                    return (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.fullName} {hasEntries ? "📊" : ""}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
            {filters.userId !== 'all' && (
              <p className="text-xs text-slate-400 mt-1">
                {users?.find(u => u.id.toString() === filters.userId)?.fullName}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Project</label>
            {projectsLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select value={filters.projectId} onValueChange={(value) => onFiltersChange({ projectId: value })}>
                <SelectTrigger className="w-full bg-slate-700 border-slate-600">
                  <SelectValue placeholder="All projects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All projects</SelectItem>
                  {projects?.map((project) => (
                    <SelectItem key={project.id} value={project.id.toString()}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {filters.projectId !== 'all' && (
              <p className="text-xs text-slate-400 mt-1">
                {projects?.find(p => p.id.toString() === filters.projectId)?.name}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Activity Type</label>
            {activitiesLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select value={filters.activityId} onValueChange={(value) => onFiltersChange({ activityId: value })}>
                <SelectTrigger className="w-full bg-slate-700 border-slate-600">
                  <SelectValue placeholder="All activities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All activities</SelectItem>
                  {activities?.map((activity) => (
                    <SelectItem key={activity.id} value={activity.id.toString()}>
                      {activity.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {filters.activityId !== 'all' && (
              <p className="text-xs text-slate-400 mt-1">
                {activities?.find(a => a.id.toString() === filters.activityId)?.name}
              </p>
            )}
          </div>
        </div>

        {/* Date and Period Filters Row */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Quick Period</label>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const today = new Date();
                  const lastWeek = new Date();
                  lastWeek.setDate(today.getDate() - 7);
                  onFiltersChange({
                    startDate: lastWeek.toISOString().split('T')[0],
                    endDate: today.toISOString().split('T')[0],
                    month: 'all',
                    year: 'all'
                  });
                }}
                className="bg-slate-700 border-slate-600 hover:bg-slate-600 text-xs flex-1"
              >
                Last Week
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const today = new Date();
                  const lastMonth = new Date();
                  lastMonth.setMonth(today.getMonth() - 1);
                  onFiltersChange({
                    startDate: lastMonth.toISOString().split('T')[0],
                    endDate: today.toISOString().split('T')[0],
                    month: 'all',
                    year: 'all'
                  });
                }}
                className="bg-slate-700 border-slate-600 hover:bg-slate-600 text-xs flex-1"
              >
                Last Month
              </Button>

            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Month</label>
            <Select value={filters.month} onValueChange={(value) => onFiltersChange({ month: value })}>
              <SelectTrigger className="w-full bg-slate-700 border-slate-600">
                <SelectValue placeholder="All months" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All months</SelectItem>
                <SelectItem value="01">January</SelectItem>
                <SelectItem value="02">February</SelectItem>
                <SelectItem value="03">March</SelectItem>
                <SelectItem value="04">April</SelectItem>
                <SelectItem value="05">May</SelectItem>
                <SelectItem value="06">June</SelectItem>
                <SelectItem value="07">July</SelectItem>
                <SelectItem value="08">August</SelectItem>
                <SelectItem value="09">September</SelectItem>
                <SelectItem value="10">October</SelectItem>
                <SelectItem value="11">November</SelectItem>
                <SelectItem value="12">December</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Year</label>
            <Select value={filters.year} onValueChange={(value) => onFiltersChange({ year: value })}>
              <SelectTrigger className="w-full bg-slate-700 border-slate-600">
                <SelectValue placeholder="All years" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All years</SelectItem>
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
                <SelectItem value="2022">2022</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => onFiltersChange({ startDate: e.target.value })}
              className="w-full h-10 px-3 rounded-md bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => onFiltersChange({ endDate: e.target.value })}
              className="w-full h-10 px-3 rounded-md bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-700">
        <nav className="flex">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                variant="ghost"
                className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id as 'data' | 'team' | 'ai')}
              >
                <Icon className="mr-2 h-4 w-4" />
                {tab.label}
              </Button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <CardContent className="p-6">
        {activeTab === null && (
          <div className="text-center py-8">
            <div className="text-slate-400 mb-4">
              <Table className="h-12 w-12 mx-auto mb-3" />
              <p className="text-lg font-medium text-slate-300">Select an Analysis View</p>
              <p className="text-sm">Choose from Data View, Team Analysis, or AI Analysis above to see detailed insights.</p>
            </div>
          </div>
        )}
        {activeTab === 'data' && <DataViewTab filters={filters} />}
        {activeTab === 'team' && <TeamAnalysisTab filters={filters} />}
        {activeTab === 'ai' && <AiAnalysisTab filters={filters} />}
      </CardContent>
    </Card>
  );
}
