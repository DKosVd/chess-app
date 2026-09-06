import { useQuery } from '@tanstack/react-query';
import { challengeApi, type LeaderboardEntry } from '@/api/challenge';

function localDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}


export function useLeaderboard(userId: string | undefined, groupId: string | undefined) {
  return useQuery<LeaderboardEntry[]>({
    queryKey: ['challenge', 'leaderboard', userId, groupId],
    queryFn: () => challengeApi.leaderboard(localDate(), groupId as string),
    enabled: Boolean(userId && groupId),
    staleTime: 15_000,
  });
}
