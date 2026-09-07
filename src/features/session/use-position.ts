import { useQuery } from '@tanstack/react-query';
import { positionQueryOptions } from './queries';


export function usePosition(positionId: string) {
  return useQuery(positionQueryOptions(positionId));
}
