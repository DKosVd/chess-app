import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAuthStore } from '@/features/auth/auth-store';
import { useProfileStore } from '@/features/profile/profile-store';
import type { Tier } from '@/api/auth';
import { FREE_MASTER_GAME_LIMIT } from './constants';
import { catalogMasterGameQueryOptions, catalogMasterGamesQueryOptions } from './queries';


export function isMasterGameVisible(tier: Tier | null | undefined, index: number): boolean {
  return tier !== 'FREE' || index < FREE_MASTER_GAME_LIMIT;
}


export function useMasterGames() {
  const userId = useAuthStore((s) => s.user?.id);
  const tier = useProfileStore((s) => s.profile?.tier ?? null);

  const query = useQuery(catalogMasterGamesQueryOptions(userId));

  const games = useMemo(
    () => (query.data ?? []).filter((_, i) => isMasterGameVisible(tier, i)),
    [tier, query.data],
  );

  return { games, isLoading: query.isLoading, isError: query.isError };
}


export function useMasterGame(id: string | null) {
  const userId = useAuthStore((s) => s.user?.id);

  const query = useQuery(catalogMasterGameQueryOptions(id, userId));

  const notFound = query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;

  return {
    game: query.data,
    isLoading: query.isLoading,
    isError: Boolean(query.isError) && !notFound,
    notFound,
  };
}
