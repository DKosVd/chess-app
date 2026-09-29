import { useMemo } from 'react';
import type { AnalysisTarget } from '@/features/analysis/constants';
import { pgnFromSans } from '@/lib/pgn';
import type { ChallengePuzzleResult } from './constants';


export type ChallengeVerdict = 'correct' | 'wrong' | 'skipped';


export interface ChallengeReviewRow {
  key: string;
  number: number;
  
  puzzleId: string;
  verdict: ChallengeVerdict;
  
  playedSan: string | null;
  
  expectedSan: string | null;
  
  target: AnalysisTarget;
}


export function challengeReviewRows(results: ChallengePuzzleResult[]): ChallengeReviewRow[] {
  return results.map((entry) => {
    
    
    const sans = entry.sans.slice(0, -1);
    const line = sans.length > 0 ? pgnFromSans(entry.startFen, sans) : '';
    return {
      key: `${entry.number}-${entry.puzzle.puzzleId}`,
      number: entry.number,
      puzzleId: entry.puzzle.puzzleId,
      verdict: entry.result,
      playedSan: entry.playedSan,
      expectedSan: entry.expectedSan,
      target: line ? { fen: entry.startFen, pgn: line } : { fen: entry.startFen },
    };
  });
}


export function useChallengeReview(results: ChallengePuzzleResult[]): ChallengeReviewRow[] {
  return useMemo(() => challengeReviewRows(results), [results]);
}
