import { queryOptions } from '@tanstack/react-query';
import { profileApi } from '@/api/profile';


export const profileKeys = {
  all: ['profile'] as const,
  detail: (userId: string | undefined) => ['profile', userId] as const,
};


export function profileQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: profileKeys.detail(userId),
    queryFn: () => profileApi.get(),
    enabled: Boolean(userId),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}
