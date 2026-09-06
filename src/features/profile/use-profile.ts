import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileApi, type ProfileSettings } from '@/api/profile';
import { useAuthStore } from '@/features/auth/auth-store';


export function useProfile() {
  const userId = useAuthStore((s) => s.user?.id);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => profileApi.get(),
    enabled: !!userId,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  const updateSettings = useMutation({
    mutationFn: (patch: Partial<ProfileSettings>) => profileApi.updateSettings(patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['profile', userId] });
    },
  });

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    refetch: query.refetch,
    updateSettings,
  };
}
