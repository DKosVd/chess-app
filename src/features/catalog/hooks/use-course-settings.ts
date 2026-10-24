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
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: catalogKeys.all }),
  });

  return {
    
    requiredAttempts: query.data?.requiredAttempts ?? null,
    
    quizTiming: query.data?.quizTiming ?? null,
    
    quizDepthMoves: query.data?.quizDepthMoves ?? null,
    
    autoNextRepetition: query.data?.autoNextRepetition ?? false,
    saveSettings: save.mutate,
    settingsSaved: save.isSuccess,
    settingsError: save.isError,
  };
}
