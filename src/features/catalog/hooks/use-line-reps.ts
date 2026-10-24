import { useMutation, useQueryClient } from '@tanstack/react-query';
import { catalogApi, type VariationProgress } from '@/api/catalog';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { progressChanged } from '@/features/catalog/utils/line-reps';
import { catalogKeys } from '@/features/catalog/api/queries';
import type { TrainerSeries } from '@/features/catalog/components/move-trainer';


export function useLineReps({
  courseId,
  lineId,
  progress,
  requiredAttempts,
}: {
  courseId: string | undefined;
  
  lineId: string | null | undefined;
  
  progress: VariationProgress | null | undefined;
  
  requiredAttempts: number | null;
}) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);

  const rep = useMutation({
    mutationFn: (attempt: {
      variationId: string;
      correct: boolean;
      
      before: VariationProgress | null;
    }) =>
      catalogApi.postVariationAttempt(courseId as string, attempt.variationId, {
        correct: attempt.correct,
      }),
    
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: catalogKeys.progress(courseId, userId) });
      void queryClient.invalidateQueries({
        queryKey: catalogKeys.courseReview(courseId, userId, 1),
      });
      
      
      void queryClient.invalidateQueries({ queryKey: catalogKeys.chaptersOfCourse(courseId) });
    },
  });

  const fresh = rep.data && rep.data.variationId === lineId ? rep.data : undefined;
  
  const current = fresh ?? progress;

  
  
  
  
  const trainedCount = Number(current?.trainedCount ?? 0);
  const firstPass = trainedCount === 0;

  
  const series: TrainerSeries | undefined =
    lineId && requiredAttempts !== null
      ? {
          done: trainedCount,
          target: requiredAttempts,
          solved: current?.status !== undefined && current.status !== 'LEARNING',
        }
      : undefined;

  return {
    series,
    
    firstPass,
    
    recordRep: (correct: boolean) => {
      if (!lineId) return;
      rep.mutate({ variationId: lineId, correct, before: progress ?? null });
    },
    repSent: rep.isSuccess,
    repError: rep.isError,
    
    repCounted: rep.data && rep.variables ? progressChanged(rep.data, rep.variables.before) : null,
  };
}
