import { useQuery } from '@tanstack/react-query';
import { analysisGamesQueryOptions } from '@/features/game-review/api/queries';
import { reviewAnalysisHref } from '@/features/game-review/constants';
import { historyRowLabel } from '@/features/game-review/utils/history-row';



export interface GameReviewHistoryItem {
  id: string;
  
  href: string;
  
  label: string;
}

export interface GameReviewHistory {
  
  items: GameReviewHistoryItem[] | null;
  failed: boolean;
  retry: () => void;
}

export function useGameReviewHistory(): GameReviewHistory {
  const query = useQuery(analysisGamesQueryOptions());
  return {
    items:
      query.data === undefined
        ? null
        : query.data.map((entry) => ({
            id: entry.id,
            href: reviewAnalysisHref({ id: entry.id }),
            label: historyRowLabel(entry.createdAt, entry.plies),
          })),
    failed: query.isError,
    retry: () => void query.refetch(),
  };
}
