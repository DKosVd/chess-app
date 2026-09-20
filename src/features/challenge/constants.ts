import type { LichessPuzzleCard } from '@/api/challenge';
import { STR } from '@/ui/strings';




export const CHALLENGE_TIME_LIMIT_FALLBACK_SECONDS = 180;


export const CHALLENGE_MAX_ERRORS = 3;


export type ChallengeFinishReason = 'errors' | 'time' | 'end';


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
