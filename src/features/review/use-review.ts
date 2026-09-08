import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reviewApi, type ReviewFilter } from '@/api/review';
import { useProgress } from '@/features/progress/use-progress';
import { reviewKeys, reviewListQueryOptions } from './queries';


export function useReviewList(filter: ReviewFilter, userId: string | undefined) {
  const itemsQuery = useQuery(reviewListQueryOptions(userId, filter));

  return {
    items: itemsQuery.data ?? [],
    isLoading: itemsQuery.isLoading,
    isError: itemsQuery.isError,
    refetch: itemsQuery.refetch,
  };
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
        void queryClient.invalidateQueries({ queryKey: reviewKeys.byUser(userId) });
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
    rows: list.items,
    isLoading: list.isLoading,
    isError: list.isError,
    refetch: list.refetch,
    toggleFavourite: favourite.toggle,
    favouritePendingId: favourite.pendingId,
    dueCount: progress.data?.dueReviewCount ?? 0,
    dueLoading: progress.isLoading,
  };
}
