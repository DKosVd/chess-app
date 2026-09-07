import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogApi, type Idea } from '@/api/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAuthStore } from '@/features/auth/auth-store';
import type { Tier } from '@/api/auth';
import { FREE_IDEA_LIMIT } from './constants';


export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}


export function limitIdeasByTier(tier: Tier | null | undefined, ideas: Idea[]): Idea[] {
  const limit = tier === 'FREE' ? FREE_IDEA_LIMIT : Number.POSITIVE_INFINITY;
  return ideas.slice(0, limit);
}


export function formatIdeaDate(date: string): string {
  const [y, m, d] = date.split('-');
  return y && m && d ? `${d}.${m}.${y}` : date;
}


export function useIdeaOfToday() {
  const userId = useAuthStore((s) => s.user?.id);
  const date = todayIso();

  const query = useQuery({
    queryKey: ['catalog', 'ideaOfToday', date, userId],
    queryFn: () => catalogApi.ideaOfToday(date),
    enabled: Boolean(userId),
    staleTime: 60_000,
    retry: false,
  });

  const notFound =
    query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;

  return {
    idea: query.data ?? null,
    isLoading: query.isLoading,
    isError: Boolean(query.isError) && !notFound,
    notFound,
  };
}


export function useCatalogIdeas() {
  const userId = useAuthStore((s) => s.user?.id);
  const tier = useAuthStore((s) => s.user?.tier ?? null);

  const query = useQuery({
    queryKey: ['catalog', 'ideas', userId],
    queryFn: () => catalogApi.listIdeas(),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });

  const ideas = useMemo(
    () => limitIdeasByTier(tier, query.data ?? []),
    [tier, query.data],
  );

  return { ideas, isLoading: query.isLoading, isError: query.isError };
}
