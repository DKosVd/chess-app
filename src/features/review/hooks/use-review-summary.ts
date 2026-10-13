import { useQueries, useQuery } from '@tanstack/react-query';
import type { Position } from '@/api/session';
import { positionQueryOptions } from '@/features/session/api/queries';
import { reviewListQueryOptions } from '@/features/review/api/queries';


export interface ReviewSummaryRow {
  position: Position;
  saved: boolean;
}


export function useReviewSummary(positionIds: string[], userId: string | undefined) {
  const positionQueries = useQueries({
    queries: positionIds.map((id) => positionQueryOptions(id)),
  });

  const savedQuery = useQuery(reviewListQueryOptions(userId, 'ALL'));

  const savedMap = new Map(
    (savedQuery.data?.items ?? []).map((item) => [item.positionId, item.savedByUser]),
  );

  const rows: ReviewSummaryRow[] = positionIds
    .map((id, i) => ({
      position: positionQueries[i]?.data,
      saved: savedMap.get(id) ?? false,
    }))
    .filter((r): r is ReviewSummaryRow => r.position !== undefined);

  const isLoading =
    (positionIds.length > 0 && positionQueries.some((q) => q.isLoading)) || savedQuery.isLoading;

  return { rows, isLoading };
}
