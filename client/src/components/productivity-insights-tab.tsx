import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { Clock, TrendingUp, Users, Target, AlertTriangle, CheckCircle, Award, Zap, Activity, BarChart3, Timer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ProductivityInsightsTabProps {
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

export default function ProductivityInsightsTab({ filters }: ProductivityInsightsTabProps) {
  const [activeView, setActiveView] = useState("overview");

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

  const { data: workingHours, isLoading: hoursLoading } = useQuery({
    queryKey: ["/api/analytics/working-hours", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all') params.set(key, value);
      });
      const response = await fetch(`/api/analytics/working-hours?${params}`);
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

  const { data: teamMeetings, isLoading: meetingsLoading } = useQuery({
    queryKey: ["/api/analytics/team-meetings", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'all') params.set(key, value);
      });
      const response = await fetch(`/api/analytics/team-meetings?${params}`);
      return response.json();
    },
  });

  const isLoading = metricsLoading || hoursLoading || activityLoading || projectsLoading || meetingsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-16 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Calculate productivity score based on multiple factors
  const calculateProductivityScore = () => {
    if (!metrics || !workingHours) return 0;
    
    const optimalWorkScore = workingHours.optimalPercentage || 0;
    const efficiencyScore = metrics.totalHours > 0 ? Math.min(100, (metrics.totalHours / (metrics.totalEntries * 1.5)) * 100) : 0;
    const consistencyScore = 100 - (workingHours.overworkedPercentage || 0);
    
    return Math.round((optimalWorkScore * 0.4 + efficiencyScore * 0.3 + consistencyScore * 0.3));
  };

  const productivityScore = calculateProductivityScore();

  // Prepare charts data
  const workingHoursData = workingHours ? [
    { name: "Optimal Hours", value: workingHours.optimalHours, percentage: workingHours.optimalPercentage },
    { name: "Overworked Hours", value: workingHours.overworkedHours, percentage: workingHours.overworkedPercentage },
    { name: "Underutilized Hours", value: workingHours.underutilizedHours, percentage: workingHours.underutilizedPercentage },
  ] : [];

  const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      {/* Enhanced Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          whileHover={{ scale: 1.03, y: -5 }}
        >
          <Card className="relative overflow-hidden border-2 border-green-500/30 bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-md hover:shadow-2xl hover:shadow-green-500/25 transition-all duration-300">
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-300">Productivity Score</p>
                  <motion.p 
                    className="text-3xl font-bold text-green-400 mb-2"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, duration: 0.3 }}
                  >
                    {productivityScore}%
                  </motion.p>
                </div>
                <motion.div
                  initial={{ rotate: -10, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                  className="p-3 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 shadow-lg"
                >
                  <Target className="h-6 w-6 text-green-400" />
                </motion.div>
              </div>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ delay: 0.5, duration: 0.8 }}
              >
                <Progress value={productivityScore} className="h-3 bg-slate-700/50" />
              </motion.div>
              <div className="absolute top-0 right-0 w-20 h-20 opacity-10">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-green-500/20 to-emerald-500/20 blur-xl"></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          whileHover={{ scale: 1.03, y: -5 }}
        >
          <Card className="relative overflow-hidden border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 backdrop-blur-md hover:shadow-2xl hover:shadow-blue-500/25 transition-all duration-300">
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-300">Total Hours</p>
                  <motion.p 
                    className="text-3xl font-bold text-blue-400 mb-2"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                  >
                    {metrics?.totalHours?.toFixed(1) || '0.0'}h
                  </motion.p>
                  <p className="text-xs text-slate-400">
                    From {metrics?.totalEntries || 0} time entries
                  </p>
                </div>
                <motion.div
                  initial={{ rotate: -10, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                  className="p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 shadow-lg"
                >
                  <Timer className="h-6 w-6 text-blue-400" />
                </motion.div>
              </div>
              <div className="absolute top-0 right-0 w-20 h-20 opacity-10">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 blur-xl"></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          whileHover={{ scale: 1.03, y: -5 }}
        >
          <Card className="relative overflow-hidden border-2 border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-red-500/10 backdrop-blur-md hover:shadow-2xl hover:shadow-orange-500/25 transition-all duration-300">
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-300">Daily Average</p>
                  <motion.p 
                    className="text-3xl font-bold text-orange-400 mb-2"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.3 }}
                  >
                    {metrics?.avgDailyHours?.toFixed(1) || 0}h
                  </motion.p>
                  <Badge 
                    variant={metrics?.avgDailyHours > 8 ? "destructive" : "default"} 
                    className={`${metrics?.avgDailyHours > 8 
                      ? "bg-red-600 border-red-500" 
                      : "bg-green-600 border-green-500"
                    } border-0 shadow-lg`}
                  >
                    {metrics?.avgDailyHours > 8 ? "High Load" : "Balanced"}
                  </Badge>
                </div>
                <motion.div
                  initial={{ rotate: -10, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.4 }}
                  className="p-3 rounded-xl bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 shadow-lg"
                >
                  <TrendingUp className="h-6 w-6 text-orange-400" />
                </motion.div>
              </div>
              <div className="absolute top-0 right-0 w-20 h-20 opacity-10">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-orange-500/20 to-red-500/20 blur-xl"></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          whileHover={{ scale: 1.03, y: -5 }}
        >
          <Card className="relative overflow-hidden border-2 border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-md hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-300">
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-300">Meeting Hours</p>
                  <motion.p 
                    className="text-3xl font-bold text-purple-400 mb-2"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.6, duration: 0.3 }}
                  >
                    {teamMeetings?.totalMeetingHours?.toFixed(1) || 0}h
                  </motion.p>
                  <p className="text-xs text-slate-400">
                    {teamMeetings?.meetingTypes?.length || 0} meeting types
                  </p>
                </div>
                <motion.div
                  initial={{ rotate: -10, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                  className="p-3 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 shadow-lg"
                >
                  <Users className="h-6 w-6 text-purple-400" />
                </motion.div>
              </div>
              <div className="absolute top-0 right-0 w-20 h-20 opacity-10">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 blur-xl"></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs value={activeView} onValueChange={setActiveView} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="patterns">Patterns</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Working Hours Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Working Hours Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={workingHoursData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      dataKey="value"
                      label={({ name, percentage }) => `${name}: ${(percentage || 0).toFixed(1)}%`}
                    >
                      {workingHoursData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} hours`, "Hours"]} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Productivity Insights */}
            <Card>
              <CardHeader>
                <CardTitle>Productivity Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  {workingHours?.optimalPercentage > 50 ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  )}
                  <div>
                    <p className="font-medium">Work-Life Balance</p>
                    <p className="text-sm text-muted-foreground">
                      {workingHours?.optimalPercentage > 50 
                        ? "Maintaining healthy work hours" 
                        : "Consider adjusting work schedule"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {metrics?.avgDailyHours < 10 ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                  )}
                  <div>
                    <p className="font-medium">Workload Management</p>
                    <p className="text-sm text-muted-foreground">
                      {metrics?.avgDailyHours < 10 
                        ? "Sustainable daily workload" 
                        : "High daily average - consider workload distribution"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {(teamMeetings?.totalMeetingHours / (metrics?.totalHours || 1)) < 0.3 ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  )}
                  <div>
                    <p className="font-medium">Meeting Efficiency</p>
                    <p className="text-sm text-muted-foreground">
                      {(teamMeetings?.totalMeetingHours / (metrics?.totalHours || 1)) < 0.3 
                        ? "Good balance of focus time vs meetings" 
                        : "High meeting load - consider optimization"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Activity Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={activityBreakdown || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip 
                    formatter={(value) => [`${value} hours`, "Hours"]}
                    labelFormatter={(label) => `Category: ${label}`}
                  />
                  <Bar dataKey="hours" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Time Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projectHours?.projects?.slice(0, 10).map((project: any, index: number) => (
                  <div key={project.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">#{project.rank}</Badge>
                        <p className="font-medium">{project.name}</p>
                      </div>
                      <Progress value={project.percentage} className="mt-2 w-full" />
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-bold">{(project.hours || 0).toFixed(1)}h</p>
                      <p className="text-sm text-muted-foreground">{(project.percentage || 0).toFixed(1)}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Meeting Types */}
            <Card>
              <CardHeader>
                <CardTitle>Meeting Types Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {teamMeetings?.meetingTypes?.map((meeting: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <p className="font-medium">{meeting.name}</p>
                      <div className="text-right">
                        <p className="font-bold">{(meeting.hours || 0).toFixed(1)}h</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Work Pattern Insights */}
            <Card>
              <CardHeader>
                <CardTitle>Work Pattern Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-medium">Overworked Days</p>
                  <Progress value={workingHours?.overworkedPercentage || 0} className="mt-2" />
                  <p className="text-sm text-muted-foreground mt-1">
                    {(workingHours?.overworkedPercentage || 0).toFixed(1)}% of days exceed 8 hours
                  </p>
                </div>
                
                <div>
                  <p className="font-medium">Optimal Work Days</p>
                  <Progress value={workingHours?.optimalPercentage || 0} className="mt-2" />
                  <p className="text-sm text-muted-foreground mt-1">
                    {(workingHours?.optimalPercentage || 0).toFixed(1)}% of days are 6-8 hours
                  </p>
                </div>

                <div>
                  <p className="font-medium">Light Work Days</p>
                  <Progress value={workingHours?.underutilizedPercentage || 0} className="mt-2" />
                  <p className="text-sm text-muted-foreground mt-1">
                    {(workingHours?.underutilizedPercentage || 0).toFixed(1)}% of days under 6 hours
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}