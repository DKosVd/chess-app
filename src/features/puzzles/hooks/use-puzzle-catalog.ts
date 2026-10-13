import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { PuzzleCatalogEntry } from '@/api/puzzles';
import { openingLabel, themeLabel } from '@/features/puzzles/constants';
import { puzzleCatalogQueryOptions } from '@/features/puzzles/api/queries';


function matches(entry: PuzzleCatalogEntry, name: string, needle: string): boolean {
  return entry.key.toLowerCase().includes(needle) || name.toLowerCase().includes(needle);
}


export function usePuzzleCatalog() {
  const query = useQuery(puzzleCatalogQueryOptions());
  const [search, setSearch] = useState('');
  const needle = search.trim().toLowerCase();

  const { themes, openings } = useMemo(() => {
    const pick = (
      entries: PuzzleCatalogEntry[],
      nameOf: (token: string) => string,
    ): PuzzleCatalogEntry[] => {
      
      
      return entries.filter((entry) => matches(entry, nameOf(entry.key), needle));
    };

    return {
      themes: pick(query.data?.themes ?? [], themeLabel),
      openings: pick(query.data?.openings ?? [], openingLabel),
    };
  }, [query.data, needle]);

  return {
    
    loading: query.isPending,
    
    error: query.isError,
    
    refetch: () => void query.refetch(),
    
    search,
    setSearch,
    themes,
    openings,
    
    empty: !query.isPending && !query.isError && themes.length === 0 && openings.length === 0,
  };
}
