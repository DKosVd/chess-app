import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Idea } from '@/api/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAccess } from '@/features/access/hooks/use-access';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import {
  catalogIdeaOfTodayQueryOptions,
  catalogIdeasQueryOptions,
} from '@/features/catalog/api/queries';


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
    refetch: () => {
      void query.refetch();
    },
  };
}


export function useCatalogIdeas() {
  const userId = useAuthStore((s) => s.user?.id);
  const { limit } = useAccess();
  const maxIdeas = limit('catalogIdeas');

  const query = useQuery(catalogIdeasQueryOptions(userId));

  const ideas = useMemo(() => limitIdeas(maxIdeas, query.data ?? []), [maxIdeas, query.data]);

  return {
    ideas,
    isLoading: query.isLoading,
    isError: query.isError,
    
    refetch: () => {
      void query.refetch();
    },
  };
}


export function useCatalogIdea(id: string) {
  const userId = useAuthStore((s) => s.user?.id);
  const { limit } = useAccess();
  const maxIdeas = limit('catalogIdeas');
  const today = useIdeaOfToday();
  const archive = useQuery(catalogIdeasQueryOptions(userId));

  const all = archive.data ?? [];
  const index = all.findIndex((idea) => idea.id === id);
  const isToday = today.idea?.id === id;
  const idea = (index >= 0 ? all[index] : undefined) ?? (isToday ? today.idea : null);

  return {
    idea,
    
    isLoading: archive.isLoading || (today.isLoading && archive.data === undefined),
    isError: Boolean(archive.isError) || today.isError,
    locked: !isToday && index >= maxIdeas,
    notFound: !idea && !archive.isLoading && !today.isLoading,
    refetch: () => {
      void archive.refetch();
      
      
      if (isToday) void today.refetch();
    },
  };
}
