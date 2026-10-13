import { useMemo } from 'react';
import { weakThemes, type WeakTheme } from '@/features/puzzles/utils/suggestions';
import { usePuzzleStats } from './use-puzzle-stats';


export function useWeakThemes(): WeakTheme[] {
  const { rating, tags } = usePuzzleStats();

  return useMemo(() => weakThemes(tags, rating), [tags, rating]);
}
