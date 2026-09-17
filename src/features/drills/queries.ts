import { queryOptions } from '@tanstack/react-query';
import { drillsApi, type DrillFilter, type DrillKind, type DrillMode } from '@/api/drills';


export const drillKeys = {
  all: ['drills'] as const,
  
  next: (kind: DrillKind, mode: DrillMode, filter: DrillFilter = {}) =>
    ['drills', 'next', kind, mode, filter.opening ?? '', filter.player ?? ''] as const,
  stormLeaderboard: (kind: DrillKind) => ['drills', 'storm-leaderboard', kind] as const,
};


export function drillNextQueryOptions(kind: DrillKind, mode: DrillMode, filter: DrillFilter = {}) {
  return queryOptions({
    queryKey: drillKeys.next(kind, mode, filter),
    queryFn: () => drillsApi.next(kind, mode, filter),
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
