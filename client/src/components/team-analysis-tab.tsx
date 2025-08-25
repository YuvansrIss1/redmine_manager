import { useQuery } from "@tanstack/react-query";
import { Users, Clock, Activity, Award, Filter } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface TeamUserAnalysis {
  userId: number;
  userName: string;
  userEmail: string;
  totalHours: number;
  projectCount: number;
  activityCount: number;
  uniqueDays: number;
  averageHoursPerDay: number;
  productivityScore: number;
  topProject: string;
  topProjectHours: number;
  lastActivity: string;
}

interface TeamAnalysisTabProps {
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

export default function TeamAnalysisTab({ filters }: TeamAnalysisTabProps) {
  // Local state for table-specific filters
  const [tableFilters, setTableFilters] = useState({
    searchName: '',
    minHours: '',
    maxHours: '',
    minProductivity: '',
    projectFilter: 'all'
  });

  const { data: teamUserData, isLoading: teamLoading } = useQuery<TeamUserAnalysis[]>({
    queryKey: ['/api/analytics/team-user-analysis', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.userId !== 'all') params.append('userId', filters.userId);
      if (filters.projectId !== 'all') params.append('projectId', filters.projectId);
      if (filters.month !== 'all') params.append('month', filters.month);
      if (filters.year !== 'all') params.append('year', filters.year);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await fetch(`/api/analytics/team-user-analysis?${params}`);
      if (!response.ok) throw new Error('Failed to fetch team user analysis');
      return response.json();
    },
  });

  // Get unique projects from the data for project filter
  const { data: projectsData } = useQuery({
    queryKey: ['/api/redmine-data/projects'],
    queryFn: async () => {
      const response = await fetch('/api/redmine-data/projects');
      if (!response.ok) throw new Error('Failed to fetch projects');
      return response.json();
    },
  });

  // Apply table filters to the data
  const filteredTeamData = teamUserData?.filter(user => {
    // Search by name
    if (tableFilters.searchName && !user.userName.toLowerCase().includes(tableFilters.searchName.toLowerCase())) {
      return false;
    }
    
    // Filter by minimum hours
    if (tableFilters.minHours && user.totalHours < parseFloat(tableFilters.minHours)) {
      return false;
    }
    
    // Filter by maximum hours
    if (tableFilters.maxHours && user.totalHours > parseFloat(tableFilters.maxHours)) {
      return false;
    }
    
    // Filter by minimum productivity score
    if (tableFilters.minProductivity && user.productivityScore < parseFloat(tableFilters.minProductivity)) {
      return false;
    }
    
    // Filter by top project
    if (tableFilters.projectFilter !== 'all' && !user.topProject.toLowerCase().includes(tableFilters.projectFilter.toLowerCase())) {
      return false;
    }
    
    return true;
  }) || [];

  const resetFilters = () => {
    setTableFilters({
      searchName: '',
      minHours: '',
      maxHours: '',
      minProductivity: '',
      projectFilter: 'all'
    });
  };

  // Calculate summary statistics using filtered data
  const totalTeamHours = filteredTeamData.reduce((sum, user) => sum + user.totalHours, 0);
  const averageProductivityScore = filteredTeamData.length > 0 
    ? filteredTeamData.reduce((sum, user) => sum + user.productivityScore, 0) / filteredTeamData.length 
    : 0;

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Team Analysis</h3>
        <p className="text-gray-400 text-sm">Individual team member productivity and performance metrics</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-slate-700 border-slate-600">
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="text-blue-400 mr-3 h-8 w-8" />
              <div>
                <div className="text-2xl font-bold text-blue-400">
                  {teamLoading ? <Skeleton className="h-8 w-16" /> : `${totalTeamHours.toFixed(1)}h`}
                </div>
                <div className="text-gray-400 text-sm">Total Team Hours</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-700 border-slate-600">
          <CardContent className="p-4">
            <div className="flex items-center">
              <Award className="text-emerald-400 mr-3 h-8 w-8" />
              <div>
                <div className="text-2xl font-bold text-emerald-400">
                  {teamLoading ? <Skeleton className="h-8 w-16" /> : `${averageProductivityScore.toFixed(1)}`}
                </div>
                <div className="text-gray-400 text-sm">Avg Productivity Score</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-700 border-slate-600">
          <CardContent className="p-4">
            <div className="flex items-center">
              <Users className="text-purple-400 mr-3 h-8 w-8" />
              <div>
                <div className="text-2xl font-bold text-purple-400">
                  {teamLoading ? <Skeleton className="h-8 w-16" /> : filteredTeamData.length}
                </div>
                <div className="text-gray-400 text-sm">Filtered Team Members</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Team Members Table */}
      <Card className="bg-slate-700 border-slate-600">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Activity className="text-blue-400 mr-3" />
              <div>
                <h4 className="font-semibold">Team Member Performance</h4>
                <p className="text-gray-400 text-sm">Detailed productivity metrics for each team member</p>
              </div>
            </div>
            <div className="text-sm text-gray-400">
              Showing {filteredTeamData.length} of {teamUserData?.length || 0} members
            </div>
          </div>

          {/* Filter Controls */}
          <div className="mb-6 p-4 bg-slate-600 rounded-lg">
            <div className="flex items-center mb-3">
              <Filter className="text-blue-400 mr-2 h-4 w-4" />
              <span className="font-medium text-sm">Table Filters</span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={resetFilters}
                className="ml-auto text-xs"
              >
                Reset Filters
              </Button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {/* Search by name */}
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Search Name</label>
                <Input
                  placeholder="Type name..."
                  value={tableFilters.searchName}
                  onChange={(e) => setTableFilters(prev => ({ ...prev, searchName: e.target.value }))}
                  className="h-8 text-sm"
                />
              </div>

              {/* Min Hours */}
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Min Hours</label>
                <Input
                  type="number"
                  placeholder="0"
                  value={tableFilters.minHours}
                  onChange={(e) => setTableFilters(prev => ({ ...prev, minHours: e.target.value }))}
                  className="h-8 text-sm"
                />
              </div>

              {/* Max Hours */}
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Max Hours</label>
                <Input
                  type="number"
                  placeholder="∞"
                  value={tableFilters.maxHours}
                  onChange={(e) => setTableFilters(prev => ({ ...prev, maxHours: e.target.value }))}
                  className="h-8 text-sm"
                />
              </div>

              {/* Min Productivity */}
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Min Productivity</label>
                <Input
                  type="number"
                  placeholder="0"
                  value={tableFilters.minProductivity}
                  onChange={(e) => setTableFilters(prev => ({ ...prev, minProductivity: e.target.value }))}
                  className="h-8 text-sm"
                />
              </div>

              {/* Project Filter */}
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Top Project</label>
                <Select 
                  value={tableFilters.projectFilter} 
                  onValueChange={(value) => setTableFilters(prev => ({ ...prev, projectFilter: value }))}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue placeholder="All Projects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Projects</SelectItem>
                    {projectsData?.slice(0, 20).map((project: any) => (
                      <SelectItem key={project.id} value={project.name}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          {teamLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-600 rounded">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="flex space-x-4">
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-600">
                    <TableHead className="text-gray-300">Team Member</TableHead>
                    <TableHead className="text-gray-300 text-center">Total Hours</TableHead>
                    <TableHead className="text-gray-300 text-center">Avg Hours/Day</TableHead>
                    <TableHead className="text-gray-300 text-center">Projects</TableHead>
                    <TableHead className="text-gray-300 text-center">Activities</TableHead>
                    <TableHead className="text-gray-300 text-center">Productivity Score</TableHead>
                    <TableHead className="text-gray-300">Top Project</TableHead>
                    <TableHead className="text-gray-300 text-center">Last Activity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTeamData.map((user, index) => (
                    <TableRow key={user.userId} className="border-slate-600 hover:bg-slate-600/50">
                      <TableCell className="font-medium">
                        <div>
                          <div className="font-semibold text-white">{user.userName}</div>
                          <div className="text-sm text-gray-400">{user.userEmail}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="text-blue-400 font-semibold">{user.totalHours.toFixed(1)}h</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="text-emerald-400">{user.averageHoursPerDay.toFixed(1)}h</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="bg-slate-600 px-2 py-1 rounded text-sm">{user.projectCount}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="bg-slate-600 px-2 py-1 rounded text-sm">{user.activityCount}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          <div className={`px-2 py-1 rounded text-sm font-semibold ${
                            user.productivityScore >= 80 ? 'bg-green-600 text-green-100' :
                            user.productivityScore >= 60 ? 'bg-yellow-600 text-yellow-100' :
                            'bg-red-600 text-red-100'
                          }`}>
                            {user.productivityScore.toFixed(1)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="text-sm text-white truncate max-w-32">{user.topProject}</div>
                          <div className="text-xs text-gray-400">{user.topProjectHours.toFixed(1)}h</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="text-sm text-gray-400">
                          {user.lastActivity ? new Date(user.lastActivity).toLocaleDateString() : 'N/A'}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredTeamData.length === 0 && !teamLoading && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-gray-400 py-8">
                        {teamUserData && teamUserData.length > 0 
                          ? "No team members match the current filters"
                          : "No team member data available for the selected period"
                        }
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
