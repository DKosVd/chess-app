import { queryOptions } from '@tanstack/react-query';
import { gamificationApi } from '@/api/gamification';


export const gamificationKeys = {
  all: ['gamification'] as const,
  detail: (userId: string | undefined) => ['gamification', userId] as const,
  achievements: (userId: string | undefined) => ['gamification', 'achievements', userId] as const,
  shop: (userId: string | undefined) => ['shop', 'items', userId] as const,
};

export function gamificationQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: gamificationKeys.detail(userId),
    queryFn: gamificationApi.get,
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}

export function achievementsQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: gamificationKeys.achievements(userId),
    queryFn: gamificationApi.achievements,
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}

export function shopQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: gamificationKeys.shop(userId),
    queryFn: gamificationApi.shop,
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}
