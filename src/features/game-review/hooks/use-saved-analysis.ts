import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analysisGameQueryOptions } from '@/features/game-review/api/queries';



export type SavedAnalysisStatus = 'none' | 'loading' | 'ready' | 'failed';

export interface SavedAnalysis {
  status: SavedAnalysisStatus;
  
  report: string | null;
  retry: () => void;
}

export function useSavedAnalysis(
  id: string | null,
  
  onPgn: (pgn: string) => void,
): SavedAnalysis {
  const query = useQuery(analysisGameQueryOptions(id));
  
  const loadedRef = useRef<string | null>(null);
  
  
  const onPgnRef = useRef(onPgn);
  onPgnRef.current = onPgn;

  const data = query.data;
  useEffect(() => {
    if (!data || loadedRef.current === data.id) return;
    loadedRef.current = data.id;
    onPgnRef.current(data.pgn);
  }, [data]);

  return {
    status: id === null ? 'none' : query.isError ? 'failed' : data ? 'ready' : 'loading',
    report: data?.analysis ?? null,
    retry: () => void query.refetch(),
  };
}
