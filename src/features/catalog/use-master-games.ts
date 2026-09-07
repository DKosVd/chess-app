import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogApi, type MasterGame } from '@/api/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAuthStore } from '@/features/auth/auth-store';
import type { Tier } from '@/api/auth';
import { FREE_MASTER_GAME_LIMIT } from './constants';


export function isMasterGameVisible(
  tier: Tier | null | undefined,
  index: number,
): boolean {
  return tier !== 'FREE' || index < FREE_MASTER_GAME_LIMIT;
}


export function useMasterGames() {
  const userId = useAuthStore((s) => s.user?.id);
  const tier = useAuthStore((s) => s.user?.tier ?? null);

  const query = useQuery({
    queryKey: ['catalog', 'masterGames', userId],
    queryFn: () => catalogApi.listMasterGames(),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });

  const games = useMemo(
    () => (query.data ?? []).filter((_, i) => isMasterGameVisible(tier, i)),
    [tier, query.data],
  );

  return { games, isLoading: query.isLoading, isError: query.isError };
}


export function useMasterGame(id: string | null) {
  const userId = useAuthStore((s) => s.user?.id);

  const query = useQuery({
    queryKey: ['catalog', 'masterGame', id, userId],
    queryFn: () => catalogApi.getMasterGame(id as string),
    enabled: Boolean(userId && id),
    staleTime: 60_000,
  });

  const notFound =
    query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;

  return {
    game: query.data as MasterGame | undefined,
    isLoading: query.isLoading,
    isError: Boolean(query.isError) && !notFound,
    notFound,
  };
}
