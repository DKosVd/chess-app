import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { PuzzleCatalogEntry } from '@/api/puzzles';
import { PUZZLE_ANGLE_TAGS } from '@/features/puzzles/constants';
import { puzzleCatalogQueryOptions } from '@/features/puzzles/api/queries';
import { catalogSize, frequentThemes } from '@/features/puzzles/utils/suggestions';
import { useWeakThemes } from './use-weak-themes';


export function useFrequentThemes(): {
  
  loading: boolean;
  
  error: boolean;
  
  empty: boolean;
  
  refetch: () => void;
  themes: PuzzleCatalogEntry[];
  
  size: number;
} {
  const query = useQuery(puzzleCatalogQueryOptions());
  const weak = useWeakThemes();

  const themes = useMemo(() => {
    const shown = [
      ...weak.map((row) => row.tag),
      ...Object.values(PUZZLE_ANGLE_TAGS).filter((tag) => tag !== undefined),
    ];
    return frequentThemes(query.data?.themes ?? [], undefined, shown);
  }, [query.data, weak]);

  return {
    loading: query.isPending,
    error: query.isError,
    empty: !query.isPending && !query.isError && themes.length === 0,
    refetch: () => void query.refetch(),
    themes,
    size: catalogSize(query.data),
  };
}
