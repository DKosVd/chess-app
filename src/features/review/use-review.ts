import { useState } from 'react';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { reviewApi, type ReviewFilter, type ReviewItem } from '@/api/review';
import { sessionApi, type Position } from '@/api/session';
import { useProgress } from '@/features/progress/use-progress';


export interface ReviewRow extends ReviewItem {
  position: Position;
}


export function useReviewList(filter: ReviewFilter, userId: string | undefined) {
  const itemsQuery = useQuery({
    queryKey: ['review', userId, filter],
    queryFn: () => reviewApi.list(filter),
    enabled: Boolean(userId),
    staleTime: 15_000,
  });

  const items = itemsQuery.data ?? [];
  const positionQueries = useQueries({
    queries: items.map((item) => ({
      queryKey: ['position', item.positionId],
      queryFn: () => sessionApi.getPosition(item.positionId),
      enabled: Boolean(userId) && items.length > 0,
      staleTime: 60_000,
    })),
  });

  const rows: ReviewRow[] = items
    .map((item, i) => ({ item, position: positionQueries[i]?.data }))
    .filter((r): r is { item: ReviewItem; position: Position } => r.position !== undefined)
    .map(({ item, position }) => ({ ...item, position }));

  const isLoading = itemsQuery.isLoading || positionQueries.some((q) => q.isLoading);
  const isError = itemsQuery.isError || positionQueries.some((q) => q.isError);

  return { rows, isLoading, isError, refetch: itemsQuery.refetch };
}


export function useReviewFavorite(userId: string | undefined) {
  const queryClient = useQueryClient();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (positionId: string) => {
      setPendingId(positionId);
      try {
        return await reviewApi.favorite(positionId);
      } finally {
        setPendingId(null);
      }
    },
    onSuccess: () => {
      if (userId) {
        void queryClient.invalidateQueries({ queryKey: ['review', userId] });
      }
    },
  });

  return {
    toggle: mutation.mutate,
    isPending: mutation.isPending,
    pendingId,
  };
}


export function useReviewPanel(userId: string | undefined) {
  const [filter, setFilter] = useState<ReviewFilter>('ALL');
  const list = useReviewList(filter, userId);
  const favourite = useReviewFavorite(userId);
  const progress = useProgress(userId);

  return {
    filter,
    setFilter,
    rows: list.rows,
    isLoading: list.isLoading,
    isError: list.isError,
    refetch: list.refetch,
    toggleFavourite: favourite.toggle,
    favouritePendingId: favourite.pendingId,
    dueCount: progress.data?.dueReviewCount ?? 0,
    dueLoading: progress.isLoading,
  };
}
