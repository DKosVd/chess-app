import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useSearch } from 'wouter';
import type { CourseReviewItem } from '@/api/catalog';
import { useAuthStore } from '@/features/auth/auth-store';
import { courseReviewHref, courseReviewLineFromSearch } from './constants';
import { courseReviewQueryOptions } from './queries';
import { useCourse } from './use-course';
import { useCourseSettings } from './use-course-settings';
import { useLineReps } from './use-line-reps';


export function useCourseReviewScreen(courseId: string | undefined) {
  const userId = useAuthStore((s) => s.user?.id);
  const search = useSearch();
  const [, navigate] = useLocation();

  const courseView = useCourse(courseId);
  const { course, gated } = courseView;
  const allowed = Boolean(course) && !gated;

  const queueQuery = useQuery(courseReviewQueryOptions(courseId, userId, allowed));

  const items = queueQuery.data?.items ?? [];

  
  const [keptLine, setKeptLine] = useState<CourseReviewItem | null>(null);
  const lineId = courseReviewLineFromSearch(search);
  const fromQueue = lineId ? (items.find((item) => item.variation.id === lineId) ?? null) : null;
  const selected = fromQueue ?? (keptLine?.variation.id === lineId ? keptLine : null);

  useEffect(() => {
    if (fromQueue) setKeptLine(fromQueue);
  }, [fromQueue]);

  
  const settings = useCourseSettings(courseId, allowed);
  const reps = useLineReps({
    courseId,
    lineId: selected?.variation.id,
    progress: selected?.progress,
    requiredAttempts: settings.requiredAttempts,
  });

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
    
    series: reps.series,
    openLine: (variationId: string) => navigate(courseReviewHref(courseId as string, variationId)),
    closeLine: () => navigate(courseReviewHref(courseId as string)),

    
    requiredAttempts: settings.requiredAttempts,
    saveRequiredAttempts: settings.saveRequiredAttempts,
    settingsSaved: settings.settingsSaved,
    settingsError: settings.settingsError,

    
    recordRep: reps.recordRep,
    repSent: reps.repSent,
    repError: reps.repError,
  };
}
