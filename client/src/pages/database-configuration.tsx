import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Database, Server, Users, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";

interface DatabaseStats {
  configured: boolean;
  database: boolean;
  users: number;
  projects: number;
  timeEntries: number;
  issues: number;
  lastSync: string;
}

export function DatabaseConfiguration() {
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/database-stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        setError("Failed to fetch database statistics");
      }
    } catch (error) {
      setError("Error connecting to database");
    } finally {
      setLoading(false);
    }
  };

  const seedDatabase = async () => {
    setSeeding(true);
    setSeedResult(null);
    setError(null);
    
    try {
      const response = await fetch("/api/admin/seed-redmine-data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      const result = await response.json();
      setSeedResult(result);
      
      if (result.success) {
        // Refresh stats after successful seeding
        await fetchStats();
      }
    } catch (error) {
      setError("Failed to seed database");
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading database configuration...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-3xl font-bold text-gray-900">Database Configuration</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Manage your Redmine database connection and sample data. The system now uses database-based analytics instead of direct API calls.
          </p>
        </motion.div>

        {/* Connection Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>Database Connection Status</span>
              </CardTitle>
              <CardDescription>
                Current database connection and data overview
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stats ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    {stats.database ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                    )}
                    <span className="font-medium">
                      Database: {stats.database ? "Connected" : "Disconnected"}
                    </span>
                    <Badge variant={stats.database ? "default" : "destructive"}>
                      {stats.database ? "Active" : "Error"}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-blue-900">{stats.users}</div>
                      <div className="text-sm text-blue-600">Users</div>
                    </div>
                    
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <Server className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-green-900">{stats.projects}</div>
                      <div className="text-sm text-green-600">Projects</div>
                    </div>
                    
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <Database className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-purple-900">{stats.timeEntries}</div>
                      <div className="text-sm text-purple-600">Time Entries</div>
                    </div>
                    
                    <div className="text-center p-3 bg-orange-50 rounded-lg">
                      <CheckCircle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-orange-900">{stats.issues}</div>
                      <div className="text-sm text-orange-600">Issues</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                  <p className="text-gray-600">Unable to connect to database</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Sample Data Management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Sample Data Management</CardTitle>
              <CardDescription>
                Populate your database with sample Redmine data for testing and demonstration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats && stats.users === 0 && stats.projects === 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Your database appears to be empty. Click the button below to populate it with sample data.
                  </AlertDescription>
                </Alert>
              )}
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Seed Sample Data</h4>
                  <p className="text-sm text-gray-600">
                    Add sample users, projects, issues, and time entries
                  </p>
                </div>
                <Button 
                  onClick={seedDatabase} 
                  disabled={seeding}
                  className="min-w-[120px]"
                >
                  {seeding ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Seeding...
                    </>
                  ) : (
                    "Seed Database"
                  )}
                </Button>
              </div>
              
              {seedResult && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4"
                >
                  <Alert variant={seedResult.success ? "default" : "destructive"}>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      {seedResult.message}
                      {seedResult.success && seedResult.counts && (
                        <div className="mt-2 text-sm">
                          <strong>Added:</strong> {seedResult.counts.users} users, {seedResult.counts.projects} projects, {seedResult.counts.timeEntries} time entries, {seedResult.counts.issues} issues
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Database-Based Analytics</CardTitle>
              <CardDescription>
                How the new system works
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-gray-600">
                <p>
                  <strong>✅ Database Storage:</strong> All Redmine data is now stored locally in PostgreSQL for faster access and offline analytics.
                </p>
                <p>
                  <strong>✅ No API Dependencies:</strong> Dashboard works without requiring live Redmine API connections.
                </p>
                <p>
                  <strong>✅ Historical Data:</strong> Analytics can work with historical data even when external systems are unavailable.
                </p>
                <p>
                  <strong>✅ Performance:</strong> Faster dashboard loading and analytics processing using local database queries.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </motion.div>
        )}
      </div>
    </div>
  );
}