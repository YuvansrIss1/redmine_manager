import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle } from "lucide-react";

interface FilterValidationProps {
  filters: {
    userId: string;
    projectId: string;
    activityId: string;
    startDate: string;
    endDate: string;
    month: string;
    year: string;
  };
  entriesCount?: number;
}

export default function FilterValidation({ filters, entriesCount }: FilterValidationProps) {
  const [validationStatus, setValidationStatus] = useState<{
    isValid: boolean;
    warnings: string[];
    activeFilters: number;
  }>({
    isValid: true,
    warnings: [],
    activeFilters: 0
  });

  useEffect(() => {
    const warnings: string[] = [];
    let activeFilters = 0;
    let isValid = true;

    // Count active filters
    if (filters.userId !== 'all') activeFilters++;
    if (filters.projectId !== 'all') activeFilters++;
    if (filters.activityId !== 'all') activeFilters++;
    if (filters.startDate) activeFilters++;
    if (filters.endDate) activeFilters++;
    if (filters.month !== 'all') activeFilters++;
    if (filters.year !== 'all') activeFilters++;

    // Date validation
    if (filters.startDate && filters.endDate) {
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      if (start > end) {
        warnings.push("Start date is after end date");
        isValid = false;
      }
      const daysDiff = (end.getTime() - start.getTime()) / (1000 * 3600 * 24);
      if (daysDiff > 365) {
        warnings.push("Date range exceeds 1 year");
      }
    }

    // Future date validation
    const today = new Date();
    if (filters.startDate && new Date(filters.startDate) > today) {
      warnings.push("Start date is in the future");
    }
    if (filters.endDate && new Date(filters.endDate) > today) {
      warnings.push("End date is in the future");
    }

    // Conflicting filters
    if ((filters.month !== 'all' || filters.year !== 'all') && (filters.startDate || filters.endDate)) {
      warnings.push("Both specific dates and month/year filters active");
    }

    // Results validation
    if (activeFilters > 0 && entriesCount === 0) {
      warnings.push("No data found for current filters");
    }

    setValidationStatus({
      isValid,
      warnings,
      activeFilters
    });
  }, [filters, entriesCount]);

  // Format date range for display
  const formatDateRange = () => {
    if (filters.startDate && filters.endDate) {
      const start = new Date(filters.startDate).toLocaleDateString();
      const end = new Date(filters.endDate).toLocaleDateString();
      return `${start} - ${end}`;
    }
    return "3-Month Historical Data";
  };

  if (validationStatus.activeFilters === 0) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="text-xs bg-slate-700 border-slate-600 text-slate-300">
          <CheckCircle className="h-3 w-3 mr-1" />
          All Data
        </Badge>
        <Badge variant="outline" className="text-xs bg-blue-900 border-blue-700 text-blue-200">
          {formatDateRange()}
        </Badge>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Badge 
        variant={validationStatus.isValid ? "default" : "destructive"} 
        className={`text-xs ${
          validationStatus.isValid 
            ? "bg-blue-900 border-blue-700 text-blue-200" 
            : "bg-red-900 border-red-700 text-red-200"
        }`}
      >
        {validationStatus.isValid ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
        {validationStatus.activeFilters} Filter{validationStatus.activeFilters !== 1 ? 's' : ''} Active
      </Badge>
      
      {entriesCount !== undefined && (
        <Badge variant="outline" className="text-xs bg-slate-700 border-slate-600 text-slate-300">
          {entriesCount} Result{entriesCount !== 1 ? 's' : ''}
        </Badge>
      )}
      
      <Badge variant="outline" className="text-xs bg-blue-900 border-blue-700 text-blue-200">
        {formatDateRange()}
      </Badge>
      
      {validationStatus.warnings.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {validationStatus.warnings.map((warning, index) => (
            <Badge key={index} variant="outline" className="text-xs bg-yellow-900 border-yellow-700 text-yellow-200">
              <AlertCircle className="h-3 w-3 mr-1" />
              {warning}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}