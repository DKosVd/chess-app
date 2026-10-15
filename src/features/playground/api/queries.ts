import { queryOptions } from '@tanstack/react-query';
import { botsApi } from '@/api/bots';


export const botKeys = {
  all: () => ['catalog', 'bots'] as const,
  one: (id: string) => ['catalog', 'bots', id] as const,
};


export function botsQueryOptions() {
  return queryOptions({
    queryKey: botKeys.all(),
    queryFn: () => botsApi.list(),
    retry: false,
    staleTime: 10 * 60 * 1000,
  });
}


export function botQueryOptions(id: string) {
  return queryOptions({
    queryKey: botKeys.one(id),
    queryFn: () => botsApi.get(id),
    retry: false,
    staleTime: 10 * 60 * 1000,
  });
}
