import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAccess } from '@/features/access/hooks/use-access';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import {
  catalogMasterGameQueryOptions,
  catalogMasterGamesQueryOptions,
} from '@/features/catalog/api/queries';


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

  return {
    games,
    isLoading: query.isLoading,
    isError: query.isError,
    
    refetch: () => {
      void query.refetch();
    },
  };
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
    refetch: () => {
      void query.refetch();
    },
  };
}


export function useMasterGameAccess(id: string) {
  const userId = useAuthStore((s) => s.user?.id);
  const { limit } = useAccess();
  const maxGames = limit('catalogGames');

  
  const list = useQuery(catalogMasterGamesQueryOptions(userId));
  const index = (list.data ?? []).findIndex((game) => game.id === id);
  const locked = index >= maxGames;

  const detail = useMasterGame(locked ? null : id);

  return {
    game: detail.game,
    isLoading: list.isLoading || detail.isLoading,
    isError: Boolean(list.isError) || detail.isError,
    notFound: detail.notFound,
    locked,
    refetch: () => {
      void list.refetch();
      detail.refetch();
    },
  };
}
