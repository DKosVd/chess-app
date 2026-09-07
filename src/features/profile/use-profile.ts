import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileApi, type ProfileSettings } from '@/api/profile';
import { useAuthStore } from '@/features/auth/auth-store';
import { profileKeys, profileQueryOptions } from './queries';


export function useProfile() {
  const userId = useAuthStore((s) => s.user?.id);
  const queryClient = useQueryClient();

  const query = useQuery(profileQueryOptions(userId));

  const updateSettings = useMutation({
    mutationFn: (patch: Partial<ProfileSettings>) => profileApi.updateSettings(patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: profileKeys.detail(userId) });
    },
  });

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    refetch: query.refetch,
    updateSettings,
  };
}
