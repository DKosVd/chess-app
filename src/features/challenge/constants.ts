import type { LichessPuzzleCard } from '@/api/challenge';
import { STR } from '@/ui/strings';




export const CHALLENGE_TIME_LIMIT_FALLBACK_SECONDS = 180;


export const CHALLENGE_MAX_ERRORS = 3;


export type ChallengeFinishReason = 'errors' | 'time' | 'end' | 'manual';


export interface ChallengePuzzleResult {
  
  puzzle: LichessPuzzleCard;
  
  startFen: string;
  
  number: number;
  
  result: 'correct' | 'wrong';
  
  sans: string[];
  
  playedSan: string | null;
  
  expectedSan: string | null;
}


export type ChallengePuzzleDetail = Pick<
  ChallengePuzzleResult,
  'sans' | 'playedSan' | 'expectedSan' | 'startFen'
>;


export function finishReasonText(reason: ChallengeFinishReason): string {
  if (reason === 'errors') return STR.challenge.reasonErrors;
  if (reason === 'time') return STR.challenge.reasonTime;
  if (reason === 'manual') return STR.challenge.reasonManual;
  return STR.challenge.reasonEnd;
}


export function errorsAreCritical(errors: number): boolean {
  return errors === CHALLENGE_MAX_ERRORS - 1;
}


export function challengeRules(): string {
  return `${STR.challenge.rulesAttempts} ${CHALLENGE_MAX_ERRORS} ${STR.challenge.rulesErrors}`;
}


export function scoreLabel(correct: number, errors: number): string {
  return `${STR.challenge.runSolved} ${correct}, ${STR.challenge.runErrors} ${errors} ${STR.challenge.outOf} ${CHALLENGE_MAX_ERRORS}`;
}


export type ChallengeProgressState = 'correct' | 'wrong' | 'current' | 'pending';


export interface ChallengeProgressItem {
  
  number: number;
  state: ChallengeProgressState;
}


export function challengeProgress(
  total: number,
  results: readonly ChallengePuzzleResult[],
  index: number,
): ChallengeProgressItem[] {
  return Array.from({ length: total }, (_, i) => ({
    number: i + 1,
    state: i < results.length ? results[i]!.result : i === index ? 'current' : 'pending',
  }));
}


const PROGRESS_WORDS: Record<ChallengeProgressState, string> = {
  correct: STR.challenge.progressSolved,
  wrong: STR.challenge.progressFailed,
  current: STR.challenge.progressCurrent,
  pending: STR.challenge.progressPending,
};

export function progressItemLabel(number: number, state: ChallengeProgressState): string {
  return `${STR.challenge.puzzle} ${number}: ${PROGRESS_WORDS[state]}`;
}
