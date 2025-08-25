import { useState, useEffect } from "react";
import { Clock, Settings, User, BarChart3, Users, RefreshCw, Home, TrendingUp, LogOut, Mail, Activity, Target, Zap, Award, Calendar, Timer } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useLocation } from "wouter";
import { queryClient } from "@/lib/queryClient";
import { useAuthNew } from "@/hooks/useAuthNew";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import MetricsCards from "@/components/metrics-cards";
import WorkingHoursAnalysis from "@/components/working-hours-analysis";
import FiltersSection from "@/components/filters-section";
import ProductivityInsightsTab from "@/components/productivity-insights-tab";
import AdvancedAnalyticsDashboard from "@/components/advanced-analytics-dashboard";
import UserIssuesTab from "@/components/user-issues-tab";
import SettingsPanel from "@/components/settings-panel";
import UserProfile from "@/components/user-profile";
import TeamManagementBox from "@/components/team-management-box";

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'settings'>('dashboard');
  const { logout } = useAuthNew();
  const [, setLocation] = useLocation();
  
  // Initialize with past month date range for better data visibility
  const getDefaultDateRange = () => {
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);
    return {
      startDate: oneMonthAgo.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0]
    };
  };

  const [filters, setFilters] = useState({
    userId: 'all',
    projectId: 'all',
    activityId: 'all',
    ...getDefaultDateRange(),
    month: 'all',
    year: 'all',
  });

  const updateFilters = (newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleRefreshData = async () => {
    // Reset to default date range
    const defaultRange = getDefaultDateRange();
    setFilters(prev => ({
      ...prev,
      ...defaultRange
    }));
    
    // Clear all analytics data from cache
    await queryClient.invalidateQueries({ queryKey: ['/api/analytics'] });
    await queryClient.invalidateQueries({ queryKey: ['/api/time-entries'] });
    // Force fresh data fetch
    await queryClient.refetchQueries();
  };

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative transition-colors duration-300">


      {/* Enhanced Header with Modern Navigation */}
      <motion.header 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-card backdrop-blur-xl border-b border-border px-6 py-4 sticky top-0 z-40 shadow-lg transition-colors duration-300"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex items-center space-x-3"
            >
              <div className="flex items-center space-x-3">
                <img 
                  src="/infiniti-logo.png" 
                  alt="Infiniti Software" 
                  className="h-8 w-auto object-contain drop-shadow-lg dark:brightness-0 dark:invert transition-all duration-300"
                />
                <Badge variant="secondary" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0 shadow-lg">
                  Live Data
                </Badge>
              </div>
            </motion.div>
            
            <nav className="flex items-center space-x-2">
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                <Button
                  variant="ghost"
                  onClick={() => setCurrentView('dashboard')}
                  className={`
                    relative overflow-hidden group transition-all duration-300
                    ${currentView === 'dashboard' 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                      : 'text-gray-700 hover:text-white hover:bg-gray-200'
                    }
                    flex items-center px-4 py-2 rounded-xl font-medium
                  `}
                >
                  <Home className="mr-2 h-5 w-5 transition-transform group-hover:scale-110" />
                  Dashboard
                  {currentView === 'dashboard' && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl -z-10"
                      transition={{ type: "spring", duration: 0.6 }}
                    />
                  )}
                </Button>
              </motion.div>
            </nav>
          </div>
          
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="flex items-center space-x-3"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                onClick={handleRefreshData}
                variant="secondary" 
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white border-0 shadow-lg"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh Data
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                variant="secondary" 
                onClick={() => setLocation('/task-reminders')}
                className="bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-700 hover:to-green-800 text-white border-0 shadow-lg"
              >
                <Mail className="mr-2 h-4 w-4" />
                Task Reminders
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <ThemeToggle />
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                variant="secondary" 
                onClick={() => setCurrentView('settings')}
                className={`${
                  currentView === 'settings' 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-700 text-white' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                } border-0 shadow-lg transition-all duration-300`}
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="bg-gray-200 hover:bg-gradient-to-r hover:from-red-600 hover:to-red-700 border-gray-300 text-gray-700 hover:text-white hover:border-red-500 transition-all duration-300 shadow-lg"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </motion.div>
            
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
            >
              <UserProfile />
            </motion.div>
          </motion.div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="flex-1 p-6 space-y-6">
        {currentView === 'dashboard' ? (
          <>
            {/* Welcome Banner */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 p-8 shadow-2xl"
            >
              <div className="absolute inset-0 bg-black/20"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2, duration: 0.6 }}
                    >
                      <h1 className="text-4xl font-bold text-white mb-2">
                        Welcome to Analytics Dashboard
                      </h1>
                      <p className="text-blue-100 text-lg max-w-2xl">
                        Real-time insights from your Redmine productivity data. Track performance, analyze trends, and optimize team efficiency.
                      </p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.6 }}
                      className="flex items-center space-x-6"
                    >
                      <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-md rounded-lg px-4 py-2">
                        <Activity className="h-5 w-5 text-green-300" />
                        <span className="text-white font-medium">Live Data</span>
                      </div>
                      <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-md rounded-lg px-4 py-2">
                        <Timer className="h-5 w-5 text-yellow-300" />
                        <span className="text-white font-medium">Real-time Sync</span>
                      </div>
                      <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-md rounded-lg px-4 py-2">
                        <Award className="h-5 w-5 text-purple-300" />
                        <span className="text-white font-medium">AI Insights</span>
                      </div>
                    </motion.div>
                  </div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    className="hidden lg:block"
                  >
                    <div className="relative">
                      <div className="w-32 h-32 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center">
                        <TrendingUp className="h-16 w-16 text-white" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <Zap className="h-4 w-4 text-white" />
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
              {/* Animated background elements */}
              <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-4 -left-4 w-24 h-24 bg-white/5 rounded-full animate-pulse"></div>
                <div className="absolute top-1/2 right-8 w-16 h-16 bg-white/5 rounded-full animate-bounce"></div>
                <div className="absolute bottom-4 left-1/3 w-12 h-12 bg-white/5 rounded-full animate-pulse"></div>
              </div>
            </motion.div>

            {/* Enhanced Metrics Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <MetricsCards filters={filters} />
            </motion.div>

            {/* Enhanced Filters Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              <FiltersSection filters={filters} onFiltersChange={updateFilters} />
            </motion.div>

            {/* Enhanced Analytics Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0, duration: 0.6 }}
            >
              <Tabs defaultValue="insights" className="space-y-6">
                <div className="bg-slate-800/50 backdrop-blur-md rounded-xl p-2 border border-slate-700">
                  <TabsList className="grid w-full grid-cols-5 bg-transparent gap-2">
                    <TabsTrigger 
                      value="insights" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white rounded-lg transition-all duration-300 hover:bg-slate-700/50"
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Productivity</span>
                      <span className="sm:hidden">Prod</span>
                    </TabsTrigger>
                    <TabsTrigger 
                      value="advanced" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white rounded-lg transition-all duration-300 hover:bg-gray-100/50"
                    >
                      <Target className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Advanced</span>
                      <span className="sm:hidden">Adv</span>
                    </TabsTrigger>
                    <TabsTrigger 
                      value="patterns" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white rounded-lg transition-all duration-300 hover:bg-gray-100/50"
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Patterns</span>
                      <span className="sm:hidden">Time</span>
                    </TabsTrigger>
                    <TabsTrigger 
                      value="issues" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white rounded-lg transition-all duration-300 hover:bg-gray-100/50"
                    >
                      <Users className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Issues</span>
                      <span className="sm:hidden">Issues</span>
                    </TabsTrigger>
                    <TabsTrigger 
                      value="teams" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-lg transition-all duration-300 hover:bg-gray-100/50"
                    >
                      <Award className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Teams</span>
                      <span className="sm:hidden">Team</span>
                    </TabsTrigger>
                  </TabsList>
                </div>

                <AnimatePresence mode="wait">
                  <TabsContent value="insights" className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ProductivityInsightsTab filters={filters} />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="advanced" className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <AdvancedAnalyticsDashboard filters={filters} />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="patterns" className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <WorkingHoursAnalysis filters={filters} />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="issues" className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <UserIssuesTab filters={filters} />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="teams" className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <TeamManagementBox />
                    </motion.div>
                  </TabsContent>
                </AnimatePresence>
              </Tabs>
            </motion.div>
          </>
        ) : (
          <SettingsPanel onRefreshData={handleRefreshData} />
        )}
      </main>
    </div>
  );
}
