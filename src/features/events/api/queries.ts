import { queryOptions } from '@tanstack/react-query';
import { eventsApi } from '@/api/events';


export const eventsKeys = {
  all: ['events'] as const,
  list: (userId: string | undefined) => ['events', 'list', userId] as const,
  detail: (id: string | undefined, userId: string | undefined) =>
    ['events', 'detail', id, userId] as const,
  level: (eventId: string | undefined, levelId: string | undefined, userId: string | undefined) =>
    ['events', 'level', eventId, levelId, userId] as const,
};


export function eventsListQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: eventsKeys.list(userId),
    queryFn: () => eventsApi.list(),
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}


export function eventQueryOptions(id: string | undefined, userId: string | undefined) {
  return queryOptions({
    queryKey: eventsKeys.detail(id, userId),
    queryFn: () => eventsApi.get(id as string),
    enabled: Boolean(userId && id),
    staleTime: 30_000,
  });
}


export function eventLevelQueryOptions(
  eventId: string | undefined,
  levelId: string | undefined,
  userId: string | undefined,
) {
  return queryOptions({
    queryKey: eventsKeys.level(eventId, levelId, userId),
    queryFn: () => eventsApi.startLevel(eventId as string, levelId as string),
    enabled: Boolean(userId && eventId && levelId),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
}
