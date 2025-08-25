import { useQuery } from "@tanstack/react-query";
import type { MetricsSummary } from "@shared/schema";

interface MetricsCardsProps {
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

export default function MetricsCards({ filters }: MetricsCardsProps) {
  // Metrics box removed as requested by user
  return null;
}