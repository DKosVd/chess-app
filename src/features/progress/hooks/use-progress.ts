import { useQuery } from '@tanstack/react-query';
import { progressQueryOptions } from '@/features/progress/api/queries';


export function useProgress(userId: string | undefined) {
  return useQuery(progressQueryOptions(userId));
}
