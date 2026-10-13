import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { VariationProgress } from '@/api/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAccess } from '@/features/access/hooks/use-access';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import {
  catalogCourseQueryOptions,
  courseProgressQueryOptions,
} from '@/features/catalog/api/queries';


export function useCourse(id: string | undefined) {
  const userId = useAuthStore((s) => s.user?.id);
  const { canSeePremium } = useAccess();

  const query = useQuery(catalogCourseQueryOptions(id, userId));

  const notFound = query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;

  const page = query.data;
  
  const gated = Boolean(page && !canSeePremium(page.premium));
  const open = Boolean(page) && !gated;

  
  const progressQuery = useQuery(courseProgressQueryOptions(id, userId, open));
  const progress = progressQuery.data ?? page?.progress;

  const course = useMemo(() => {
    if (!page) return page;
    if (!progress) return page;
    return {
      ...page,
      progress,
      
      dueCount: progress.due ?? page.dueCount ?? 0,
    };
  }, [page, progress]);

  
  const progressByVariation = useMemo(() => {
    const map: Record<string, VariationProgress> = {};
    for (const item of course?.progress.variations ?? []) map[item.variationId] = item;
    return map;
  }, [course]);

  return {
    course,
    progressByVariation,
    isLoading: query.isLoading,
    isError: Boolean(query.isError) && !notFound,
    notFound,
    gated,
    refetch: query.refetch,
    
    refetchProgress: progressQuery.refetch,
  };
}
