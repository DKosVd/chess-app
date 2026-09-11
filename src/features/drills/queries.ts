import { queryOptions } from '@tanstack/react-query';
import { drillsApi, type DrillKind, type DrillMode } from '@/api/drills';


export const drillKeys = {
  all: ['drills'] as const,
  next: (kind: DrillKind, mode: DrillMode) => ['drills', 'next', kind, mode] as const,
  stormLeaderboard: (kind: DrillKind) => ['drills', 'storm-leaderboard', kind] as const,
};


export function drillNextQueryOptions(kind: DrillKind, mode: DrillMode) {
  return queryOptions({
    queryKey: drillKeys.next(kind, mode),
    queryFn: () => drillsApi.next(kind, mode),
    staleTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
}


export function drillStormLeaderboardQueryOptions(kind: DrillKind) {
  return queryOptions({
    queryKey: drillKeys.stormLeaderboard(kind),
    queryFn: () => drillsApi.stormLeaderboard(kind),
    staleTime: 30_000,
    retry: false,
  });
}
