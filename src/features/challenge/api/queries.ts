import { queryOptions } from '@tanstack/react-query';
import { challengeApi } from '@/api/challenge';


export const challengeKeys = {
  all: ['challenge'] as const,
  today: (userId: string | undefined) => ['challenge', userId] as const,
  leaderboard: (userId: string | undefined, date?: string) =>
    ['challenge', 'leaderboard', userId, date ?? 'today'] as const,
};


export function challengeTodayQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: challengeKeys.today(userId),
    queryFn: () => challengeApi.today(),
    enabled: Boolean(userId),
    staleTime: 30_000,
    retry: false,
  });
}


export function leaderboardQueryOptions(userId: string | undefined, date?: string) {
  return queryOptions({
    queryKey: challengeKeys.leaderboard(userId, date),
    queryFn: () => challengeApi.leaderboard(date),
    enabled: Boolean(userId),
    staleTime: 15_000,
    
    
    retry: false,
  });
}
