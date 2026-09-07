import { queryOptions } from '@tanstack/react-query';
import { challengeApi } from '@/api/challenge';


export function localDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}


export const challengeKeys = {
  all: ['challenge'] as const,
  today: (userId: string | undefined, groupId: string | undefined) =>
    ['challenge', userId, groupId] as const,
  leaderboard: (userId: string | undefined, groupId: string | undefined) =>
    ['challenge', 'leaderboard', userId, groupId] as const,
};


export function challengeTodayQueryOptions(
  userId: string | undefined,
  groupId: string | undefined,
  date: string = localDate(),
) {
  return queryOptions({
    queryKey: challengeKeys.today(userId, groupId),
    queryFn: () => challengeApi.today(date, groupId as string),
    enabled: Boolean(userId && groupId),
    staleTime: 30_000,
    retry: false,
  });
}


export function leaderboardQueryOptions(
  userId: string | undefined,
  groupId: string | undefined,
  date: string = localDate(),
) {
  return queryOptions({
    queryKey: challengeKeys.leaderboard(userId, groupId),
    queryFn: () => challengeApi.leaderboard(date, groupId as string),
    enabled: Boolean(userId && groupId),
    staleTime: 15_000,
  });
}
