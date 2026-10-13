import { useQuery } from '@tanstack/react-query';
import { leaderboardQueryOptions } from '@/features/challenge/api/queries';


export function useLeaderboard(userId: string | undefined, date?: string) {
  return useQuery(leaderboardQueryOptions(userId, date));
}
