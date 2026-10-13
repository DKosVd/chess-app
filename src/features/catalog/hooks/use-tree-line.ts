import { useMemo } from 'react';
import type { SolutionLine } from '@/features/board/utils/solution';
import { treeLine } from '@/features/catalog/utils/tree-line';


export function useTreeLine(
  source: { pgn?: string | null; fen: string } | null,
): SolutionLine | null {
  return useMemo(() => (source ? treeLine(source) : null), [source]);
}
