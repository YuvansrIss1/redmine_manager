import { useQuery } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Users, AlertCircle, CheckCircle, Clock } from "lucide-react";
import type { UserIssueStatus } from "@shared/schema";

interface UserIssuesTabProps {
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

export default function UserIssuesTab({ filters }: UserIssuesTabProps) {
  const { data: userIssues, isLoading } = useQuery<UserIssueStatus[]>({
    queryKey: ['/api/user-issues', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.userId !== 'all') params.append('userId', filters.userId);
      if (filters.projectId !== 'all') params.append('projectId', filters.projectId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.month !== 'all') params.append('month', filters.month);
      if (filters.year !== 'all') params.append('year', filters.year);

      const response = await fetch(`/api/user-issues?${params}`);
      if (!response.ok) throw new Error('Failed to fetch user issues');
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const totalUsers = userIssues?.length || 0;
  const totalIssues = userIssues?.reduce((sum, user) => sum + user.totalIssues, 0) || 0;
  const totalOverdue = userIssues?.reduce((sum, user) => sum + user.overdueTasks, 0) || 0;

  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'closed':
      case 'resolved':
        return 'bg-green-600 text-white';
      case 'in progress':
      case 'assigned':
        return 'bg-blue-600 text-white';
      case 'new':
      case 'open':
        return 'bg-gray-600 text-white';
      case 'feedback':
        return 'bg-yellow-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'urgent':
      case 'immediate':
        return 'bg-red-600 text-white';
      case 'high':
        return 'bg-orange-600 text-white';
      case 'normal':
        return 'bg-blue-600 text-white';
      case 'low':
        return 'bg-gray-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Users with assigned issues
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Issues</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIssues}</div>
            <p className="text-xs text-muted-foreground">
              Across all selected users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Tasks</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{totalOverdue}</div>
            <p className="text-xs text-muted-foreground">
              Past due date
            </p>
          </CardContent>
        </Card>
      </div>

      {/* User Issues Table */}
      <Card>
        <CardHeader>
          <CardTitle>User Issue Status</CardTitle>
          <CardDescription>
            Current workload and progress for each team member
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Total Issues</TableHead>
                  <TableHead>Status Distribution</TableHead>
                  <TableHead>Priority Distribution</TableHead>
                  <TableHead>Assigned Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Overdue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!userIssues || userIssues.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                      No user issues found for the selected filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  userIssues.map((user) => (
                    <TableRow key={user.userId}>
                      <TableCell className="font-medium">{user.fullName}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{user.totalIssues}</span>
                          <Clock className="h-3 w-3 text-gray-400" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.issuesByStatus.map((status, index) => (
                            <Badge 
                              key={index} 
                              className={`text-xs ${getStatusBadgeVariant(status.status)}`}
                            >
                              {status.status}: {status.count}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.issuesByPriority.map((priority, index) => (
                            <Badge 
                              key={index} 
                              className={`text-xs ${getPriorityBadgeVariant(priority.priority)}`}
                            >
                              {priority.priority}: {priority.count}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {user.earliestAssigned ? (
                            <span className="text-gray-600">
                              {new Date(user.earliestAssigned).toLocaleDateString()}
                            </span>
                          ) : (
                            <span className="text-gray-400">N/A</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {user.nearestDue ? (
                            <span className={`${new Date(user.nearestDue) < new Date() ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                              {new Date(user.nearestDue).toLocaleDateString()}
                            </span>
                          ) : (
                            <span className="text-gray-400">N/A</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.overdueTasks > 0 ? (
                          <Badge className="bg-red-600 text-white">
                            {user.overdueTasks}
                          </Badge>
                        ) : (
                          <span className="text-green-600 font-medium">None</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}