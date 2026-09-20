import { queryOptions } from '@tanstack/react-query';
import { drillsApi, type DrillFilter, type DrillKind, type DrillMode } from '@/api/drills';


export const drillKeys = {
  all: ['drills'] as const,
  
  next: (userId: string | undefined, kind: DrillKind, mode: DrillMode, filter: DrillFilter = {}) =>
    ['drills', 'next', userId ?? 'anon', kind, mode, filter.q ?? ''] as const,
  stormLeaderboard: (kind: DrillKind) => ['drills', 'storm-leaderboard', kind] as const,
};


export function drillNextQueryOptions(
  userId: string | undefined,
  kind: DrillKind,
  mode: DrillMode,
  filter: DrillFilter = {},
) {
  return queryOptions({
    queryKey: drillKeys.next(userId, kind, mode, filter),
    enabled: Boolean(userId),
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
