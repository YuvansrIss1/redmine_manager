import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users, Clock, Mail, User, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface TeamMember {
  id: number;
  name: string;
  email: string;
  hours: number;
  projects: string[];
}

interface Team {
  managerId: number;
  managerName: string;
  managerEmail: string;
  teamName: string;
  memberCount: number;
  totalTeamHours: number;
  sharedProjects: string[];
  members: TeamMember[];
}

interface Manager {
  id: number;
  name: string;
  email: string;
  totalHours: number;
  projectCount: number;
}

interface TeamStructure {
  teams: Team[];
  managers: Manager[];
  totalMembers: number;
  totalProjects: number;
  lastUpdated: string;
}

export default function TeamManagementBox() {
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);

  const { data: teamStructure, isLoading, error } = useQuery<TeamStructure>({
    queryKey: ['/api/team-structure'],
    queryFn: async () => {
      const response = await fetch('/api/team-structure');
      if (!response.ok) throw new Error('Failed to fetch team structure');
      return response.json();
    },
  });

  const handleTeamClick = (managerId: number) => {
    setSelectedTeamId(selectedTeamId === managerId ? null : managerId);
  };

  if (isLoading) {
    return (
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-white">
            <Users className="h-5 w-5 text-blue-500" />
            <span>Team Management</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full bg-slate-700" />
          <Skeleton className="h-4 w-3/4 bg-slate-700" />
          <Skeleton className="h-4 w-1/2 bg-slate-700" />
        </CardContent>
      </Card>
    );
  }

  if (error || !teamStructure) {
    return (
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-white">
            <Users className="h-5 w-5 text-red-500" />
            <span>Team Management</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-400">Unable to load team information</p>
        </CardContent>
      </Card>
    );
  }

  const { teams, managers, totalMembers, totalProjects } = teamStructure;
  const selectedTeam = teams.find(team => team.managerId === selectedTeamId);

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-400">{teams.length}</div>
            <div className="text-sm text-slate-400">Active Teams</div>
          </CardContent>
        </Card>
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-400">{managers.length}</div>
            <div className="text-sm text-slate-400">Team Managers</div>
          </CardContent>
        </Card>
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-400">{totalMembers}</div>
            <div className="text-sm text-slate-400">Total Members</div>
          </CardContent>
        </Card>
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-400">{totalProjects}</div>
            <div className="text-sm text-slate-400">Total Projects</div>
          </CardContent>
        </Card>
      </div>

      {/* Teams Table */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-white">
            <Users className="h-5 w-5 text-blue-500" />
            <span>Team Structure</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {teams.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No team structure detected</p>
              <p className="text-sm">Teams will appear based on project collaboration</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-slate-600">
                  <TableHead className="text-slate-300">Team Name</TableHead>
                  <TableHead className="text-slate-300">Manager</TableHead>
                  <TableHead className="text-slate-300">Email</TableHead>
                  <TableHead className="text-slate-300">Members</TableHead>
                  <TableHead className="text-slate-300">Total Hours</TableHead>
                  <TableHead className="text-slate-300">Projects</TableHead>
                  <TableHead className="text-slate-300">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teams.map((team) => (
                  <TableRow key={team.managerId} className="border-slate-600 hover:bg-slate-700/50">
                    <TableCell className="text-white font-medium">{team.teamName}</TableCell>
                    <TableCell className="text-slate-300">{team.managerName}</TableCell>
                    <TableCell className="text-slate-400">{team.managerEmail}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-blue-600 text-white">
                        {team.memberCount}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-300">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span>{Math.round(team.totalTeamHours)}h</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-400">{team.sharedProjects.length}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTeamClick(team.managerId)}
                        className="text-blue-400 hover:text-blue-300 hover:bg-slate-700"
                      >
                        {selectedTeamId === team.managerId ? (
                          <>
                            <ChevronUp className="h-4 w-4 mr-1" />
                            Hide Details
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4 mr-1" />
                            View Details
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Team Details */}
      {selectedTeam && (
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">
              {selectedTeam.teamName} - Team Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Manager Info */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Manager Information</h3>
              <div className="bg-slate-700/50 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-slate-400">Name</div>
                    <div className="text-white font-medium">{selectedTeam.managerName}</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Email</div>
                    <div className="text-slate-300">{selectedTeam.managerEmail}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Team Members */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Team Members</h3>
              {selectedTeam.members.length === 0 ? (
                <p className="text-slate-400 italic">No direct reports identified</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-600">
                      <TableHead className="text-slate-300">Name</TableHead>
                      <TableHead className="text-slate-300">Email</TableHead>
                      <TableHead className="text-slate-300">Hours</TableHead>
                      <TableHead className="text-slate-300">Projects</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedTeam.members.map((member) => (
                      <TableRow key={member.id} className="border-slate-600">
                        <TableCell className="text-white">{member.name}</TableCell>
                        <TableCell className="text-slate-400">{member.email}</TableCell>
                        <TableCell className="text-slate-300">{Math.round(member.hours)}h</TableCell>
                        <TableCell className="text-slate-400">{member.projects.length}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>

            {/* Shared Projects */}
            {selectedTeam.sharedProjects.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Shared Projects</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedTeam.sharedProjects.map((project, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="border-slate-500 text-slate-300"
                    >
                      {project}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Last Updated */}
      <div className="text-xs text-slate-500 text-center">
        Last updated: {new Date(teamStructure.lastUpdated).toLocaleString()}
      </div>
    </div>
  );
}