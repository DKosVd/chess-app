import { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useSearch } from 'wouter';
import { catalogApi, type CourseReviewItem } from '@/api/catalog';
import { useAuthStore } from '@/features/auth/auth-store';
import { courseReviewHref, courseReviewLineFromSearch } from './constants';
import type { TrainerSeries } from './move-trainer';
import { catalogKeys, courseReviewQueryOptions, courseSettingsQueryOptions } from './queries';
import { useCourse } from './use-course';


export function useCourseReviewScreen(courseId: string | undefined) {
  const userId = useAuthStore((s) => s.user?.id);
  const search = useSearch();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const courseView = useCourse(courseId);
  const { course, gated } = courseView;
  const allowed = Boolean(course) && !gated;

  const queueQuery = useQuery(courseReviewQueryOptions(courseId, userId, allowed));
  const settingsQuery = useQuery(courseSettingsQueryOptions(courseId, userId, allowed));

  const items = queueQuery.data?.items ?? [];

  
  const [keptLine, setKeptLine] = useState<CourseReviewItem | null>(null);
  const lineId = courseReviewLineFromSearch(search);
  const fromQueue = lineId ? (items.find((item) => item.variation.id === lineId) ?? null) : null;
  const selected = fromQueue ?? (keptLine?.variation.id === lineId ? keptLine : null);

  useEffect(() => {
    if (fromQueue) setKeptLine(fromQueue);
  }, [fromQueue]);

  const invalidateCourseReview = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: catalogKeys.all });
  }, [queryClient]);

  
  const rep = useMutation({
    mutationFn: ({ variationId, correct }: { variationId: string; correct: boolean }) =>
      catalogApi.postVariationAttempt(courseId as string, variationId, { correct }),
    onSuccess: invalidateCourseReview,
  });

  
  const settings = useMutation({
    mutationFn: (requiredAttempts: number) =>
      catalogApi.saveCourseSettings(courseId as string, { requiredAttempts }),
    onSuccess: invalidateCourseReview,
  });

  
  const repProgress =
    rep.data && rep.data.variationId === selected?.variation.id ? rep.data : undefined;
  const series: TrainerSeries | undefined =
    selected && settingsQuery.data
      ? {
          done: repProgress?.independentSolves ?? selected.progress.independentSolves ?? 0,
          target: settingsQuery.data.requiredAttempts,
        }
      : undefined;

  return {
    course,
    isLoading: courseView.isLoading || (allowed && queueQuery.isLoading),
    isError: courseView.isError || queueQuery.isError,
    notFound: courseView.notFound,
    gated,
    refetch: courseView.refetch,

    
    items,
    
    dueCount: course?.dueCount ?? items.length,

    
    selected,
    
    series,
    openLine: (variationId: string) => navigate(courseReviewHref(courseId as string, variationId)),
    closeLine: () => navigate(courseReviewHref(courseId as string)),

    
    requiredAttempts: settingsQuery.data?.requiredAttempts ?? null,
    saveRequiredAttempts: settings.mutate,
    isSavingSettings: settings.isPending,
    settingsSaved: settings.isSuccess,
    settingsError: settings.isError,

    
    recordRep: (correct: boolean) => {
      if (!selected) return;
      rep.mutate({ variationId: selected.variation.id, correct });
    },
    repPending: rep.isPending,
    repSent: rep.isSuccess,
    repError: rep.isError,
  };
}
