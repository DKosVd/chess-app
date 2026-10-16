import { queryOptions } from '@tanstack/react-query';
import {
  DRILL_PLAYER_MIN_QUERY,
  drillsApi,
  type DrillFilter,
  type DrillKind,
  type DrillMode,
} from '@/api/drills';
import { OPENINGS_LIMIT, openingsApi } from '@/api/openings';


export const drillKeys = {
  all: ['drills'] as const,
  
  next: (userId: string | undefined, kind: DrillKind, mode: DrillMode, filter: DrillFilter = {}) =>
    [
      'drills',
      'next',
      userId ?? 'anon',
      kind,
      mode,
      filter.color ?? '',
      filter.q ?? '',
      filter.eco ?? '',
      filter.opening ?? '',
      filter.player ?? '',
      filter.opponent ?? '',
      filter.result ?? '',
      filter.fen ?? '',
    ] as const,
  
  players: (query: string) => ['drills', 'players', query] as const,
  
  byId: (id: string) => ['drills', 'item', id] as const,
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


export function drillItemQueryOptions(id: string) {
  return queryOptions({
    queryKey: drillKeys.byId(id),
    queryFn: () => drillsApi.byId(id),
    staleTime: 30 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}


export function drillPlayersQueryOptions(query: string, enabled = true) {
  return queryOptions({
    queryKey: drillKeys.players(query),
    enabled: enabled && query.trim().length >= DRILL_PLAYER_MIN_QUERY,
    queryFn: () => drillsApi.searchPlayers(query),
    staleTime: 5 * 60_000,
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


export function openingsQueryOptions(query: string, enabled = true) {
  return queryOptions({
    queryKey: ['openings', 'search', query] as const,
    queryFn: () => openingsApi.search(query),
    
    
    enabled: enabled && query.trim().length > 0,
    staleTime: 30 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
    select: (entries) => entries.slice(0, OPENINGS_LIMIT),
  });
}
