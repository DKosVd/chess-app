import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { VariationProgress } from '@/api/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAuthStore } from '@/features/auth/auth-store';
import { useProfileStore } from '@/features/profile/profile-store';
import { isPremiumVisible } from './use-catalog';
import { catalogCourseQueryOptions } from './queries';


export function useCourse(id: string | undefined) {
  const userId = useAuthStore((s) => s.user?.id);
  const tier = useProfileStore((s) => s.profile?.tier ?? null);

  const query = useQuery(catalogCourseQueryOptions(id, userId));

  const notFound = query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;

  const course = query.data;
  const gated = Boolean(course && !isPremiumVisible(tier, course.premium));

  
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
  };
}
