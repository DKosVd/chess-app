import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '@/api/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAuthStore } from '@/features/auth/auth-store';
import { isPremiumVisible } from './use-catalog';
import {
  persistCourseProgress,
  readCourseProgressCache,
  type CourseProgressCache,
  type VariationTraining,
} from './course-progress-cache';


export function useCourse(id: string | undefined) {
  const userId = useAuthStore((s) => s.user?.id);
  const tier = useAuthStore((s) => s.user?.tier ?? null);

  const query = useQuery({
    queryKey: ['catalog', 'course', id, userId],
    queryFn: () => catalogApi.getCourse(id as string),
    enabled: Boolean(userId && id),
    staleTime: 60_000,
  });

  const notFound =
    query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;

  const course = query.data;
  const gated = Boolean(course && !isPremiumVisible(tier, course.premium));

  return {
    course,
    isLoading: query.isLoading,
    isError: Boolean(query.isError) && !notFound,
    notFound,
    gated,
  };
}


export function useCourseProgress(userId: string | undefined, courseId: string) {
  const [cache, setCache] = useState<CourseProgressCache>(() =>
    readCourseProgressCache(userId),
  );

  const recordTrained = useCallback(
    (variationId: string, perfect: boolean) => {
      setCache((prev) => {
        const prevTraining = prev[courseId]?.[variationId];
        const nextTraining: VariationTraining = {
          trainedCount: (prevTraining?.trainedCount ?? 0) + 1,
          lastTrainedAt: new Date().toISOString(),
          lastPerfect: perfect,
        };
        const next: CourseProgressCache = {
          ...prev,
          [courseId]: {
            ...(prev[courseId] ?? {}),
            [variationId]: nextTraining,
          },
        };
        persistCourseProgress(userId ?? '', next);
        return next;
      });
    },
    [userId, courseId],
  );

  return {
    
    courseProgress: cache[courseId] ?? {},
    recordTrained,
  };
}
