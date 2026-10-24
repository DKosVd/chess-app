import { queryOptions } from '@tanstack/react-query';
import { analysisGamesApi } from '@/api/analysis-games';



export const analysisGamesKeys = {
  all: ['analysis', 'games'] as const,
  list: () => ['analysis', 'games', 'list'] as const,
  detail: (id: string) => ['analysis', 'games', 'detail', id] as const,
};


export function analysisGamesQueryOptions() {
  return queryOptions({
    queryKey: analysisGamesKeys.list(),
    queryFn: () => analysisGamesApi.list(),
    
    
    staleTime: 60_000,
    retry: false,
  });
}


export function analysisGameQueryOptions(id: string | null) {
  return queryOptions({
    queryKey: analysisGamesKeys.detail(id ?? ''),
    queryFn: () => analysisGamesApi.get(id ?? ''),
    enabled: Boolean(id),
    staleTime: 60_000,
    retry: false,
  });
}
