import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { PuzzleCatalogEntry } from '@/api/puzzles';
import { motifLabel, openingLabel } from './motif-names';
import { puzzleCatalogQueryOptions } from './queries';


const VISIBLE_WITHOUT_SEARCH = 8;


export function usePuzzleCatalog() {
  const [search, setSearch] = useState('');
  const query = useQuery(puzzleCatalogQueryOptions());
  const term = search.trim().toLowerCase();

  const { themes, openings } = useMemo(() => {
    const match = (entry: PuzzleCatalogEntry, name: string) =>
      !term || entry.key.toLowerCase().includes(term) || name.toLowerCase().includes(term);
    const keep = (entries: PuzzleCatalogEntry[], nameOf: (token: string) => string) =>
      term
        ? entries.filter((entry) => match(entry, nameOf(entry.key)))
        : entries.slice(0, VISIBLE_WITHOUT_SEARCH);
    return {
      themes: keep(query.data?.themes ?? [], motifLabel),
      openings: keep(query.data?.openings ?? [], openingLabel),
    };
  }, [query.data, term]);

  return {
    search,
    setSearch,
    
    loading: query.isPending,
    
    error: query.isError,
    themes,
    openings,
    
    empty: !query.isPending && !query.isError && themes.length === 0 && openings.length === 0,
  };
}
