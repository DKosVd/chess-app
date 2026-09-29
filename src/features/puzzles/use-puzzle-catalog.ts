import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { PuzzleCatalogEntry } from '@/api/puzzles';
import { puzzleCatalogQueryOptions } from './queries';


const VISIBLE_WITHOUT_SEARCH = 8;


export function usePuzzleCatalog() {
  const query = useQuery(puzzleCatalogQueryOptions());

  const { themes, openings } = useMemo(() => {
    const keep = (entries: PuzzleCatalogEntry[]) => entries.slice(0, VISIBLE_WITHOUT_SEARCH);
    return {
      themes: keep(query.data?.themes ?? []),
      openings: keep(query.data?.openings ?? []),
    };
  }, [query.data]);

  return {
    
    loading: query.isPending,
    
    error: query.isError,
    themes,
    openings,
    
    empty: !query.isPending && !query.isError && themes.length === 0 && openings.length === 0,
  };
}
