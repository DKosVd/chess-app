import { useQuery } from '@tanstack/react-query';
import { progressQueryOptions } from './queries';


export function useProgress(userId: string | undefined) {
  return useQuery(progressQueryOptions(userId));
}
