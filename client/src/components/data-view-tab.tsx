import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { TimeEntryWithDetails } from "@shared/schema";

interface DataViewTabProps {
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

export default function DataViewTab({ filters }: DataViewTabProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const entriesPerPage = 50;

  const { data: entries, isLoading, error } = useQuery<TimeEntryWithDetails[]>({
    queryKey: ['/api/time-entries', filters],
    queryFn: async () => {
      try {
        const params = new URLSearchParams();
        if (filters.userId !== 'all') params.append('userId', filters.userId);
        if (filters.projectId !== 'all') params.append('projectId', filters.projectId);
        if (filters.activityId !== 'all') params.append('activityId', filters.activityId);
        if (filters.month !== 'all') params.append('month', filters.month);
        if (filters.year !== 'all') params.append('year', filters.year);
        if (filters.startDate) params.append('startDate', filters.startDate);
        if (filters.endDate) params.append('endDate', filters.endDate);

        const response = await fetch(`/api/time-entries?${params}`);
        if (!response.ok) {
          console.error(`Failed to fetch time entries: ${response.status} ${response.statusText}`);
          return [];
        }
        const data = await response.json();
        console.log(`Fetched ${data.length} time entries with filters:`, filters);
        return data;
      } catch (error) {
        console.error('Error fetching time entries:', error);
        return [];
      }
    },
    retry: 1,
    retryDelay: 1000,
  });

  const totalEntries = entries?.length || 0;
  const totalPages = Math.ceil(totalEntries / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const paginatedEntries = entries?.slice(startIndex, endIndex) || [];

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  if (isLoading) {
    return (
      <div>
        <div className="mb-4">
          <Skeleton className="h-6 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-400 mb-2">Error loading time entries</p>
        <p className="text-gray-500 text-sm">Please try refreshing the page or adjusting your filters</p>
      </div>
    );
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'status-completed';
      case 'in-progress':
        return 'status-in-progress';
      case 'pending':
        return 'status-pending';
      default:
        return 'status-pending';
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Time Tracking Data</h3>
        <p className="text-gray-400 text-sm">
          {totalEntries === 0 
            ? 'No entries found. Try adjusting filters or selecting "All team members" to see more data.'
            : `Showing ${startIndex + 1}-${Math.min(endIndex, totalEntries)} of ${totalEntries} entries for the selected filters. Live data from your Redmine system.`
          }
        </p>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-700 hover:bg-slate-700">
              <TableHead className="text-gray-300">User</TableHead>
              <TableHead className="text-gray-300">Project</TableHead>
              <TableHead className="text-gray-300">Activity</TableHead>
              <TableHead className="text-gray-300">Hours</TableHead>
              <TableHead className="text-gray-300">Date</TableHead>
              <TableHead className="text-gray-300">Redmine ID</TableHead>
              <TableHead className="text-gray-300">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {totalEntries === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                  No time entries found for the selected filters.
                </TableCell>
              </TableRow>
            ) : (
              paginatedEntries.map((entry, index) => (
                <TableRow key={`${entry.id}-${entry.date}-${index}`} className="hover:bg-slate-750">
                  <TableCell className="font-medium">{entry.user.fullName}</TableCell>
                  <TableCell>{entry.project.name}</TableCell>
                  <TableCell>{entry.activity.name}</TableCell>
                  <TableCell className="font-medium">{entry.hours}h</TableCell>
                  <TableCell>
                    {new Date(entry.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </TableCell>
                  <TableCell>
                    {entry.redmineId && (
                      <span className="text-blue-400">{entry.redmineId}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={`status-badge ${getStatusBadgeVariant(entry.status)}`}>
                      {entry.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-slate-400">
            Page {currentPage} of {totalPages} ({totalEntries} total entries)
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNumber = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                if (pageNumber > totalPages) return null;
                
                return (
                  <Button
                    key={pageNumber}
                    variant={currentPage === pageNumber ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNumber)}
                    className={currentPage === pageNumber 
                      ? "bg-blue-600 text-white hover:bg-blue-700" 
                      : "bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
                    }
                  >
                    {pageNumber}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}