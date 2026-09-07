import { useQuery } from '@tanstack/react-query';
import { leaderboardQueryOptions } from './queries';


export function useLeaderboard(userId: string | undefined, groupId: string | undefined) {
  return useQuery(leaderboardQueryOptions(userId, groupId));
}
