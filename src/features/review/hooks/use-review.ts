import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  reviewApi,
  supportsReviewKind,
  type ReviewCounts,
  type ReviewFilter,
  type ReviewKind,
} from '@/api/review';
import {
  reviewKeys,
  reviewListQueryOptions,
  REVIEW_PAGE_SIZE,
} from '@/features/review/api/queries';
import { orderReviewRows } from '@/features/review/utils/order-rows';



const EMPTY_COUNTS: ReviewCounts = {
  readyCount: 0,
  scheduledCount: 0,
};

export function useReviewList(
  filter: ReviewFilter,
  userId: string | undefined,
  page = 1,
  kind: ReviewKind | null = null,
) {
  const itemsQuery = useQuery(reviewListQueryOptions(userId, filter, page, kind));

  return {
    items: itemsQuery.data?.items ?? [],
    total: itemsQuery.data?.total ?? 0,
    
    counts: itemsQuery.data ?? EMPTY_COUNTS,
    isLoading: itemsQuery.isLoading,
    itemsQueryIsFetching: itemsQuery.isFetching,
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
  
  
  const [kind, setKind] = useState<ReviewKind | null>(null);
  const [page, setPage] = useState(1);
  const list = useReviewList(filter, userId, page, kind);
  const favourite = useReviewFavorite(userId);

  const totalPages = Math.max(1, Math.ceil(list.total / REVIEW_PAGE_SIZE));

  const changeFilter = (next: ReviewFilter) => {
    setFilter(next);
    setPage(1);
  };

  
  
  const changeKind = (next: ReviewKind | null) => {
    setKind(next);
    setPage(1);
  };

  return {
    filter,
    setFilter: changeFilter,
    kind,
    setKind: changeKind,
    
    kindAvailable: supportsReviewKind(filter),
    
    rows: orderReviewRows(list.items),
    page,
    totalPages,
    setPage,
    isLoading: list.isLoading,
    
    isFetching: list.itemsQueryIsFetching,
    isError: list.isError,
    refetch: list.refetch,
    toggleFavourite: favourite.toggle,
    favouritePendingId: favourite.pendingId,
    counts: list.counts,
    
    readyCount: list.counts.readyCount,
    
    queueCount: list.counts.readyCount + list.counts.scheduledCount,
  };
}


export type ReviewPanelState = ReturnType<typeof useReviewPanel>;
