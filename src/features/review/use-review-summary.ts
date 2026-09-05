import { useQueries, useQuery } from '@tanstack/react-query';
import { reviewApi } from '@/api/review';
import { sessionApi, type Position } from '@/api/session';


export interface ReviewSummaryRow {
  position: Position;
  saved: boolean;
}


export function useReviewSummary(
  positionIds: string[],
  userId: string | undefined,
) {
  const positionQueries = useQueries({
    queries: positionIds.map((id) => ({
      queryKey: ['position', id],
      queryFn: () => sessionApi.getPosition(id),
      enabled: positionIds.length > 0 && Boolean(userId),
      staleTime: 60_000,
    })),
  });

  const savedQuery = useQuery({
    queryKey: ['review', userId, 'ALL'],
    queryFn: () => reviewApi.list('ALL'),
    enabled: Boolean(userId),
    staleTime: 15_000,
  });

  const savedMap = new Map(
    (savedQuery.data ?? []).map((item) => [item.positionId, item.savedByUser]),
  );

  const rows: ReviewSummaryRow[] = positionIds
    .map((id, i) => ({
      position: positionQueries[i]?.data,
      saved: savedMap.get(id) ?? false,
    }))
    .filter((r): r is ReviewSummaryRow => r.position !== undefined);

  const isLoading =
    (positionIds.length > 0 && positionQueries.some((q) => q.isLoading)) ||
    savedQuery.isLoading;

  return { rows, isLoading };
}
