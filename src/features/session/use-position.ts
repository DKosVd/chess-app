import { useQuery } from '@tanstack/react-query';
import { sessionApi, type Position } from '@/api/session';


export function usePosition(positionId: string) {
  return useQuery<Position>({
    queryKey: ['position', positionId],
    queryFn: () => sessionApi.getPosition(positionId),
    staleTime: 60_000,
    enabled: Boolean(positionId),
  });
}
