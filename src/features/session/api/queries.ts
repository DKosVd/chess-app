import { queryOptions } from '@tanstack/react-query';
import { sessionApi } from '@/api/session';


export const sessionKeys = {
  position: (positionId: string) => ['position', positionId] as const,
  detail: (sessionId: string) => ['session', sessionId] as const,
};


export function sessionQueryOptions(sessionId: string | null) {
  return queryOptions({
    queryKey: sessionKeys.detail(sessionId ?? ''),
    queryFn: () => sessionApi.get(sessionId as string),
    enabled: Boolean(sessionId),
    staleTime: 30_000,
  });
}


export function positionQueryOptions(positionId: string) {
  return queryOptions({
    queryKey: sessionKeys.position(positionId),
    queryFn: () => sessionApi.getPosition(positionId),
    enabled: Boolean(positionId),
    staleTime: 60_000,
  });
}
