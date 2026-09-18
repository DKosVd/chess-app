import { useMemo } from 'react';
import type { AnalysisTarget } from '@/features/analysis/constants';
import { pgnFromSans } from '@/lib/pgn';
import type { ChallengePuzzleResult } from './constants';


export interface ChallengeReviewRow {
  key: string;
  number: number;
  wrong: boolean;
  
  playedSan: string | null;
  
  expectedSan: string | null;
  
  target: AnalysisTarget;
}


export function challengeReviewRows(results: ChallengePuzzleResult[]): ChallengeReviewRow[] {
  return results.map((entry) => {
    
    
    const sans = entry.sans.slice(0, -1);
    const line = sans.length > 0 ? pgnFromSans(entry.puzzle.fen, sans) : '';
    return {
      key: `${entry.number}-${entry.puzzle.id}`,
      number: entry.number,
      wrong: entry.result === 'wrong',
      playedSan: entry.playedSan,
      expectedSan: entry.expectedSan,
      target: line ? { fen: entry.puzzle.fen, pgn: line } : { fen: entry.puzzle.fen },
    };
  });
}


export function useChallengeReview(results: ChallengePuzzleResult[]): ChallengeReviewRow[] {
  return useMemo(() => challengeReviewRows(results), [results]);
}
