import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reviewApi, type ReviewFilter } from '@/api/review';
import { useProgress } from '@/features/progress/use-progress';
import { reviewKeys, reviewListQueryOptions, REVIEW_PAGE_SIZE } from './queries';


export function useReviewList(filter: ReviewFilter, userId: string | undefined, page = 1) {
  const itemsQuery = useQuery(reviewListQueryOptions(userId, filter, page));

  return {
    items: itemsQuery.data?.items ?? [],
    total: itemsQuery.data?.total ?? 0,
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
  const [page, setPage] = useState(1);
  const list = useReviewList(filter, userId, page);
  const favourite = useReviewFavorite(userId);
  const progress = useProgress(userId);

  const totalPages = Math.max(1, Math.ceil(list.total / REVIEW_PAGE_SIZE));

  const changeFilter = (next: ReviewFilter) => {
    setFilter(next);
    setPage(1);
  };

  return {
    filter,
    setFilter: changeFilter,
    rows: list.items,
    page,
    totalPages,
    setPage,
    isLoading: list.isLoading,
    isError: list.isError,
    refetch: list.refetch,
    toggleFavourite: favourite.toggle,
    favouritePendingId: favourite.pendingId,
    dueCount: progress.data?.dueReviewCount ?? 0,
    dueLoading: progress.isLoading,
  };
}
