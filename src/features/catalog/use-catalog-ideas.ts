import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Idea } from '@/api/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAccess } from '@/features/access/use-access';
import { useAuthStore } from '@/features/auth/auth-store';
import { catalogIdeaOfTodayQueryOptions, catalogIdeasQueryOptions } from './queries';


export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}


export function limitIdeas(limit: number, ideas: Idea[]): Idea[] {
  return ideas.slice(0, limit);
}


export function formatIdeaDate(date: string): string {
  const [y, m, d] = date.split('-');
  return y && m && d ? `${d}.${m}.${y}` : date;
}


export function useIdeaOfToday() {
  const userId = useAuthStore((s) => s.user?.id);
  const date = todayIso();

  const query = useQuery(catalogIdeaOfTodayQueryOptions(date, userId));

  const notFound = query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;

  return {
    idea: query.data ?? null,
    isLoading: query.isLoading,
    isError: Boolean(query.isError) && !notFound,
    notFound,
  };
}


export function useCatalogIdeas() {
  const userId = useAuthStore((s) => s.user?.id);
  const { limit } = useAccess();
  const maxIdeas = limit('catalogIdeas');

  const query = useQuery(catalogIdeasQueryOptions(userId));

  const ideas = useMemo(() => limitIdeas(maxIdeas, query.data ?? []), [maxIdeas, query.data]);

  return { ideas, isLoading: query.isLoading, isError: query.isError };
}
