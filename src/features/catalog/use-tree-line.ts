import { useMemo } from 'react';
import type { SolutionLine } from '@/features/board/solution';
import { treeLine } from './tree-line';


export function useTreeLine(
  source: { pgn?: string | null; fen: string } | null,
): SolutionLine | null {
  return useMemo(() => (source ? treeLine(source) : null), [source]);
}
