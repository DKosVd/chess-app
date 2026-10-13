import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogApi } from '@/api/catalog';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { catalogKeys, courseSettingsQueryOptions } from '@/features/catalog/api/queries';


export function useCourseSettings(courseId: string | undefined, allowed: boolean) {
  const userId = useAuthStore((s) => s.user?.id);
  const queryClient = useQueryClient();

  const query = useQuery(courseSettingsQueryOptions(courseId, userId, allowed));

  
  const save = useMutation({
    mutationFn: (requiredAttempts: number) =>
      catalogApi.saveCourseSettings(courseId as string, { requiredAttempts }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: catalogKeys.all }),
  });

  return {
    
    requiredAttempts: query.data?.requiredAttempts ?? null,
    saveRequiredAttempts: save.mutate,
    settingsSaved: save.isSuccess,
    settingsError: save.isError,
  };
}
