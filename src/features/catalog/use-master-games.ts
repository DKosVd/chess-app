import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAccess } from '@/features/access/use-access';
import { useAuthStore } from '@/features/auth/auth-store';
import { catalogMasterGameQueryOptions, catalogMasterGamesQueryOptions } from './queries';


export function isWithinLimit(index: number, limit: number): boolean {
  return index < limit;
}


export function useMasterGames() {
  const userId = useAuthStore((s) => s.user?.id);
  const { limit } = useAccess();
  const maxGames = limit('catalogGames');

  const query = useQuery(catalogMasterGamesQueryOptions(userId));

  const games = useMemo(
    () => (query.data ?? []).filter((_, i) => isWithinLimit(i, maxGames)),
    [maxGames, query.data],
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
