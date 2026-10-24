import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogApi, type UserCourseSettings } from '@/api/catalog';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { catalogKeys, courseSettingsQueryOptions } from '@/features/catalog/api/queries';


export function useCourseSettings(courseId: string | undefined, allowed: boolean) {
  const userId = useAuthStore((s) => s.user?.id);
  const queryClient = useQueryClient();

  const query = useQuery(courseSettingsQueryOptions(courseId, userId, allowed));

  
  const save = useMutation({
    mutationFn: (patch: Partial<UserCourseSettings>) =>
      
      
      catalogApi.saveCourseSettings(
        courseId as string,
        {
          ...query.data,
          ...patch,
        } as UserCourseSettings,
      ),
    onMutate: async (patch) => {
      const key = catalogKeys.courseSettings(courseId, userId);
      
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<UserCourseSettings>(key);
      if (previous) queryClient.setQueryData<UserCourseSettings>(key, { ...previous, ...patch });
      return { previous };
    },
    onError: (_error, _patch, context) => {
      
      if (context?.previous) {
        queryClient.setQueryData(catalogKeys.courseSettings(courseId, userId), context.previous);
      }
    },
    onSuccess: (data) => {
      
      queryClient.setQueryData(catalogKeys.courseSettings(courseId, userId), data);
      void queryClient.invalidateQueries({ queryKey: catalogKeys.all });
    },
  });

  return {
    
    requiredAttempts: query.data?.requiredAttempts ?? null,
    
    quizTiming: query.data?.quizTiming ?? null,
    
    quizDepthMoves: query.data?.quizDepthMoves ?? null,
    
    autoNextRepetition: query.data?.autoNextRepetition ?? false,
    saveSettings: save.mutate,
    
    settingsSaving: save.isPending,
    settingsSaved: save.isSuccess,
    settingsError: save.isError,
  };
}
