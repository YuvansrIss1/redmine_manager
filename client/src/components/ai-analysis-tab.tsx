import { useQuery } from "@tanstack/react-query";
import { Brain, BarChart, FileText, TrendingUp, AlertTriangle, CheckCircle, RefreshCw, Database, Zap, Sparkles, Target, Award } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import type { ActivityBreakdown, MetricsSummary } from "@shared/schema";

interface AIInsights {
  executiveSummary: string;
  keyTrends: string[];
  inefficiencies: string[];
  recommendations: string[];
  anomalies: string[];
  productivityScore: number;
  focusAreas: string[];
}

interface RedmineStatus {
  configured: boolean;
  aiConfigured: boolean;
  lastSync: string | null;
}

interface AiAnalysisTabProps {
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

export default function AiAnalysisTab({ filters }: AiAnalysisTabProps) {
  const [syncingRedmine, setSyncingRedmine] = useState(false);

  const { data: metrics, isLoading: metricsLoading } = useQuery<MetricsSummary>({
    queryKey: ['/api/analytics/metrics', filters],
  });

  const { data: activityBreakdown, isLoading: activityLoading, error: activityError } = useQuery<ActivityBreakdown[]>({
    queryKey: ['/api/analytics/activity-breakdown', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.userId !== 'all') params.append('userId', filters.userId);
      if (filters.projectId !== 'all') params.append('projectId', filters.projectId);
      if (filters.activityId !== 'all') params.append('activityId', filters.activityId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await fetch(`/api/analytics/activity-breakdown?${params}`);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch activity breakdown: ${errorText}`);
      }
      return response.json();
    },
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const { data: aiInsights, isLoading: aiLoading, error: aiError } = useQuery<AIInsights>({
    queryKey: ['/api/analytics/ai-insights', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.userId !== 'all') params.append('userId', filters.userId);
      if (filters.projectId !== 'all') params.append('projectId', filters.projectId);
      if (filters.activityId !== 'all') params.append('activityId', filters.activityId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await fetch(`/api/analytics/ai-insights?${params}`);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch AI insights: ${errorText}`);
      }
      return response.json();
    },
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const { data: redmineStatus, error: redmineError } = useQuery<RedmineStatus>({
    queryKey: ['/api/redmine/status'],
    queryFn: async () => {
      const response = await fetch('/api/redmine/status');
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch Redmine status: ${errorText}`);
      }
      return response.json();
    },
    retry: 2,
    retryDelay: 1000,
  });

  const handleRedmineSync = async (syncType: string) => {
    setSyncingRedmine(true);
    try {
      const response = await fetch('/api/redmine/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ syncType }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Sync failed: ${errorText}`);
      }
      
      // Refresh data after sync
      window.location.reload();
    } catch (error) {
      console.error('Sync error:', error);
      // Show user-friendly error message
      alert(`Sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSyncingRedmine(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Deep Work':
        return 'text-emerald-400';
      case 'Shallow Work':
        return 'text-blue-400';
      case 'Meetings':
        return 'text-purple-400';
      case 'Breaks':
        return 'text-orange-400';
      default:
        return 'text-gray-400';
    }
  };

  const isLoading = metricsLoading || activityLoading || aiLoading;

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Brain className="text-purple-400 mr-3" />
            <div>
              <h3 className="text-lg font-semibold">AI Analysis Report</h3>
              <p className="text-gray-400 text-sm">Real-time productivity insights powered by AI</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Badge variant={redmineStatus?.configured ? "default" : "secondary"} className={redmineStatus?.configured ? "bg-emerald-600" : "bg-gray-600"}>
                <Database className="w-3 h-3 mr-1" />
                Redmine {redmineStatus?.configured ? "Connected" : "Not Connected"}
              </Badge>
              <Badge variant={redmineStatus?.aiConfigured ? "default" : "secondary"} className={redmineStatus?.aiConfigured ? "bg-blue-600" : "bg-gray-600"}>
                <Zap className="w-3 h-3 mr-1" />
                AI {redmineStatus?.aiConfigured ? "Enabled" : "Disabled"}
              </Badge>
            </div>
            {redmineStatus?.configured && (
              <Button
                onClick={() => handleRedmineSync('all')}
                disabled={syncingRedmine}
                size="sm"
                variant="outline"
                className="bg-emerald-700 hover:bg-emerald-600 text-emerald-100"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${syncingRedmine ? 'animate-spin' : ''}`} />
                {syncingRedmine ? 'Importing Data...' : 'Import Redmine Data'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="bg-slate-700 border-slate-600">
              <CardContent className="p-4 text-center">
                <Skeleton className="h-8 w-16 mx-auto mb-2" />
                <Skeleton className="h-4 w-20 mx-auto" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Card className="bg-slate-700 border-slate-600">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-400">{(metrics?.totalHours || 0).toFixed(1)}h</div>
                <div className="text-gray-400 text-sm">Total Hours</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-700 border-slate-600">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-emerald-400">
                  {((metrics?.totalHours || 0) * 0.85).toFixed(1)}h
                </div>
                <div className="text-gray-400 text-sm">Productive Hours</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-700 border-slate-600">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-400">
                  {((metrics?.totalHours || 0) * 0.15).toFixed(1)}h
                </div>
                <div className="text-gray-400 text-sm">Over-Productive</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-700 border-slate-600">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-400">
                  {(metrics?.optimalHoursPercentage || 0).toFixed(1)}%
                </div>
                <div className="text-gray-400 text-sm">Efficiency Rate</div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Daily Activity Breakdown */}
      <Card className="bg-slate-700 border-slate-600 mb-8">
        <CardContent className="p-6">
          <div className="flex items-center mb-4">
            <BarChart className="text-gray-400 mr-3" />
            <div>
              <h4 className="font-semibold">Daily Activity Breakdown</h4>
              <p className="text-gray-400 text-sm">Detailed analysis of time allocation across activity categories</p>
            </div>
          </div>

          {activityLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : activityError ? (
            <div className="text-center py-8">
              <AlertTriangle className="text-red-400 mx-auto mb-4" size={48} />
              <div className="text-red-400 font-medium mb-2">Failed to load activity data</div>
              <div className="text-gray-400 text-sm">{activityError.message}</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-600">
                    <TableHead className="text-gray-300">Activity Category</TableHead>
                    <TableHead className="text-right text-gray-300">Hours</TableHead>
                    <TableHead className="text-right text-gray-300">Percentage</TableHead>
                    <TableHead className="text-left text-gray-300 pl-4">Key Activities</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activityBreakdown?.map((breakdown, index) => (
                    <TableRow key={index} className="border-slate-600">
                      <TableCell className={`font-medium ${getCategoryColor(breakdown.category)}`}>
                        {breakdown.category}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {(breakdown.hours || 0).toFixed(1)}h
                      </TableCell>
                      <TableCell className="text-right">
                        {(breakdown.percentage || 0).toFixed(1)}%
                      </TableCell>
                      <TableCell className="pl-4 text-sm text-gray-400">
                        {(breakdown.keyActivities || []).join(', ')} 
                        {(breakdown.keyActivities || []).length > 0 && ' (+more)'}
                      </TableCell>
                    </TableRow>
                  ))}
                  {activityBreakdown?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-gray-400 py-8">
                        No activity data available for the selected filters.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Executive Summary */}
      {aiInsights?.executiveSummary && (
        <Card className="bg-slate-700 border-slate-600 mb-8">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <Brain className="text-purple-400 mr-3" size={24} />
              <h4 className="text-lg font-semibold">AI Executive Summary</h4>
            </div>
            <p className="text-gray-300 leading-relaxed">{aiInsights.executiveSummary}</p>
          </CardContent>
        </Card>
      )}

      {/* Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="bg-slate-700 border-slate-600">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <TrendingUp className="text-blue-400 mr-3" />
              <h4 className="font-semibold">Key Trends</h4>
            </div>
            <p className="text-gray-400 text-sm mb-4">AI-identified patterns in your work</p>
            <div className="space-y-3">
              {aiInsights?.keyTrends?.map((trend, index) => (
                <div key={index} className="flex items-start">
                  <CheckCircle className="text-blue-400 mt-1 mr-3 text-sm flex-shrink-0" />
                  <p className="text-sm">{trend}</p>
                </div>
              )) || (
                <p className="text-gray-400 text-sm">No trends data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-700 border-slate-600">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <AlertTriangle className="text-red-400 mr-3" />
              <h4 className="font-semibold">Identified Inefficiencies</h4>
            </div>
            <p className="text-gray-400 text-sm mb-4">AI-detected areas for improvement</p>
            <div className="space-y-3">
              {aiInsights?.inefficiencies?.map((inefficiency, index) => (
                <div key={index} className="flex items-start">
                  <AlertTriangle className="text-red-400 mt-1 mr-3 text-sm flex-shrink-0" />
                  <p className="text-sm">{inefficiency}</p>
                </div>
              )) || (
                <p className="text-gray-400 text-sm">No inefficiencies detected</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Recommendations */}
      {aiInsights?.recommendations && aiInsights.recommendations.length > 0 && (
        <Card className="bg-slate-700 border-slate-600 mb-8">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <CheckCircle className="text-emerald-400 mr-3" />
              <h4 className="font-semibold">AI Recommendations</h4>
            </div>
            <p className="text-gray-400 text-sm mb-6">Personalized suggestions based on your work patterns</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiInsights.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start p-4 bg-slate-800 rounded-lg">
                  <CheckCircle className="text-emerald-400 mt-1 mr-3 flex-shrink-0" />
                  <p className="text-sm">{recommendation}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Additional AI Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {aiInsights?.anomalies && aiInsights.anomalies.length > 0 && (
          <Card className="bg-slate-700 border-slate-600">
            <CardContent className="p-6">
              <div className="flex items-center mb-4">
                <AlertTriangle className="text-orange-400 mr-3" />
                <h4 className="font-semibold text-orange-400">Anomalies Detected</h4>
              </div>
              <p className="text-gray-400 text-sm mb-4">AI-identified unusual patterns</p>
              <div className="space-y-3">
                {aiInsights.anomalies.map((anomaly, index) => (
                  <div key={index} className="flex items-start">
                    <AlertTriangle className="text-orange-400 mt-1 mr-3 text-sm flex-shrink-0" />
                    <p className="text-sm">{anomaly}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {aiInsights?.focusAreas && aiInsights.focusAreas.length > 0 && (
          <Card className="bg-slate-700 border-slate-600">
            <CardContent className="p-6">
              <div className="flex items-center mb-4">
                <Brain className="text-purple-400 mr-3" />
                <h4 className="font-semibold text-purple-400">Priority Focus Areas</h4>
              </div>
              <p className="text-gray-400 text-sm mb-4">AI-recommended improvement priorities</p>
              <div className="space-y-3">
                {aiInsights.focusAreas.map((area, index) => (
                  <div key={index} className="flex items-start">
                    <Brain className="text-purple-400 mt-1 mr-3 text-sm flex-shrink-0" />
                    <p className="text-sm">{area}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-slate-700 border-slate-600">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <CheckCircle className="text-blue-400 mr-3" />
              <h4 className="font-semibold text-blue-400">Recommendations</h4>
            </div>
            <p className="text-gray-400 text-sm mb-4">Actionable insights for improvement</p>
            <div className="space-y-3 text-sm">
              <p>• Enhance time tracking granularity for better insights</p>
              <p>• Implement focus strategies for deep work optimization</p>
              <p>• Promote time management techniques like time blocking</p>
              <p>• Analyze recurring tasks for automation opportunities</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
