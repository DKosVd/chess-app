import { useQuery } from '@tanstack/react-query';
import { positionQueryOptions } from '@/features/session/api/queries';


export function usePosition(positionId: string) {
  return useQuery(positionQueryOptions(positionId));
}
