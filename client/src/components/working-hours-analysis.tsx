import { useQuery } from "@tanstack/react-query";
import { PieChart, Clock, TrendingUp, AlertTriangle, CheckCircle, Activity, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import type { WorkingHoursAnalysis } from "@shared/schema";

interface WorkingHoursAnalysisProps {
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

export default function WorkingHoursAnalysis({ filters }: WorkingHoursAnalysisProps) {
  const { data: analysis, isLoading } = useQuery<WorkingHoursAnalysis>({
    queryKey: ['/api/analytics/working-hours', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.userId !== 'all') params.append('userId', filters.userId);
      if (filters.projectId !== 'all') params.append('projectId', filters.projectId);
      if (filters.activityId !== 'all') params.append('activityId', filters.activityId);
      if (filters.month !== 'all') params.append('month', filters.month);
      if (filters.year !== 'all') params.append('year', filters.year);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await fetch(`/api/analytics/working-hours?${params}`);
      if (!response.ok) throw new Error('Failed to fetch working hours analysis');
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card className="metrics-card">
        <CardContent className="p-6">
          <Skeleton className="h-6 w-48 mb-2" />
          <Skeleton className="h-4 w-64 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="text-center">
                <Skeleton className="h-10 w-16 mx-auto mb-2" />
                <Skeleton className="h-4 w-24 mx-auto mb-1" />
                <Skeleton className="h-3 w-32 mx-auto" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="relative overflow-hidden border-2 border-slate-600/30 bg-gradient-to-br from-slate-800/50 to-slate-700/50 backdrop-blur-md hover:shadow-2xl transition-all duration-300">
        <CardHeader className="pb-4">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="flex items-center"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Working Hours Analysis
              </CardTitle>
              <p className="text-slate-400 text-sm">Daily productivity patterns and work-life balance insights</p>
            </div>
          </motion.div>
        </CardHeader>

        <CardContent className="p-6 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="relative p-6 rounded-xl bg-gradient-to-br from-emerald-500/10 to-green-500/10 border border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/20 transition-all duration-300"
            >
              <div className="text-center">
                <motion.div 
                  className="text-4xl font-bold text-emerald-400 mb-2"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.3 }}
                >
                  {(analysis?.optimalPercentage || 0).toFixed(0)}%
                </motion.div>
                <div className="flex items-center justify-center mb-2">
                  <CheckCircle className="h-4 w-4 text-emerald-400 mr-2" />
                  <span className="text-sm font-semibold text-slate-300">Optimal Hours</span>
                </div>
                <Badge className="bg-emerald-600/20 text-emerald-300 border-emerald-500/30 mb-2">
                  7.5-8.5h daily
                </Badge>
                <div className="text-xs text-slate-400">Working within recommended range</div>
              </div>
              <div className="absolute top-2 right-2 w-16 h-16 opacity-10">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-emerald-500/20 to-green-500/20 blur-xl"></div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="relative p-6 rounded-xl bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/30 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300"
            >
              <div className="text-center">
                <motion.div 
                  className="text-4xl font-bold text-orange-400 mb-2"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.3 }}
                >
                  {(analysis?.overworkedPercentage || 0).toFixed(0)}%
                </motion.div>
                <div className="flex items-center justify-center mb-2">
                  <AlertTriangle className="h-4 w-4 text-orange-400 mr-2" />
                  <span className="text-sm font-semibold text-slate-300">Overworked</span>
                </div>
                <Badge className="bg-orange-600/20 text-orange-300 border-orange-500/30 mb-2">
                  &gt;8.5h daily
                </Badge>
                <div className="text-xs text-slate-400">May indicate burnout risk</div>
              </div>
              <div className="absolute top-2 right-2 w-16 h-16 opacity-10">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-orange-500/20 to-red-500/20 blur-xl"></div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="relative p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300"
            >
              <div className="text-center">
                <motion.div 
                  className="text-4xl font-bold text-blue-400 mb-2"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.7, duration: 0.3 }}
                >
                  {(analysis?.underutilizedPercentage || 0).toFixed(0)}%
                </motion.div>
                <div className="flex items-center justify-center mb-2">
                  <TrendingUp className="h-4 w-4 text-blue-400 mr-2" />
                  <span className="text-sm font-semibold text-slate-300">Underutilized</span>
                </div>
                <Badge className="bg-blue-600/20 text-blue-300 border-blue-500/30 mb-2">
                  &lt;7.5h daily
                </Badge>
                <div className="text-xs text-slate-400">Potential for increased productivity</div>
              </div>
              <div className="absolute top-2 right-2 w-16 h-16 opacity-10">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 blur-xl"></div>
              </div>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="p-4 rounded-xl bg-slate-700/30 border border-slate-600/30"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-slate-400 mr-2" />
                <span className="text-sm font-medium text-slate-300">Average Daily Hours</span>
              </div>
              <span className="font-bold text-xl text-white">
                {((analysis?.optimalHours || 0) * 8 + (analysis?.overworkedHours || 0) * 9 + (analysis?.underutilizedHours || 0) * 7) / 
                 Math.max(1, (analysis?.optimalHours || 0) + (analysis?.overworkedHours || 0) + (analysis?.underutilizedHours || 0))}h
              </span>
            </div>
          </motion.div>
        </CardContent>

        {/* Animated background elements */}
        <div className="absolute top-0 right-0 w-32 h-32 opacity-5">
          <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500 to-purple-600 blur-2xl animate-pulse"></div>
        </div>
      </Card>
    </motion.div>
  );
}
