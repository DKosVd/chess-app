import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogApi, type CourseCard } from '@/api/catalog';
import type { Tier } from '@/api/auth';
import { useAuthStore } from '@/features/auth/auth-store';
import {
  readCourseProgressCache,
  trainedVariationCount,
} from './course-progress-cache';


export interface CatalogCourseRow extends CourseCard {
  trainedCount: number;
}


export function isPremiumVisible(
  tier: Tier | null | undefined,
  premium: boolean,
): boolean {
  return !premium || tier === 'LITE' || tier === 'PRO';
}


export function useCatalogCourses() {
  const userId = useAuthStore((s) => s.user?.id);
  const tier = useAuthStore((s) => s.user?.tier ?? null);

  const query = useQuery({
    queryKey: ['catalog', 'courses', userId],
    queryFn: () => catalogApi.listCourses(),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });

  
  const localCache = useMemo(() => readCourseProgressCache(userId), [userId]);
  const courses = useMemo<CatalogCourseRow[]>(() => {
    const visible = (query.data ?? []).filter((c) => isPremiumVisible(tier, c.premium));
    return visible.map((c) => ({
      ...c,
      trainedCount: trainedVariationCount(c.id, localCache),
    }));
  }, [query.data, tier, localCache]);

  return {
    courses,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
