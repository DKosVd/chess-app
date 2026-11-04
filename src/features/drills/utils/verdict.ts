import type { EvalCategoryId } from '@/features/drills/constants';
import { evalScore } from './eval';




export const ACCEPT_LOSS_CP = 50;


export type MoveVerdictSource = 'engine' | 'server' | 'tolerance' | 'unchecked';


export type EvalVerdictSource = 'engine' | 'stored';


export type VerdictSource = MoveVerdictSource | EvalVerdictSource;

export interface MoveVerdict {
  correct: boolean;
  source: MoveVerdictSource;
  
  lossCp: number | null;
}

export interface MoveVerdictInput {
  playedUci: string;
  
  expected: ReadonlySet<string>;
  
  engineBestUci: string | null;
  
  lossCp: number | null;
}


export function judgeMove({
  playedUci,
  expected,
  engineBestUci,
  lossCp,
}: MoveVerdictInput): MoveVerdict {
  
  if (expected.has(playedUci)) {
    return { correct: true, source: 'server', lossCp };
  }
  
  if (engineBestUci !== null && engineBestUci === playedUci) {
    return { correct: true, source: 'engine', lossCp };
  }
  if (lossCp !== null && lossCp <= ACCEPT_LOSS_CP) {
    return { correct: true, source: 'tolerance', lossCp };
  }
  
  
  return { correct: false, source: engineBestUci === null ? 'unchecked' : 'engine', lossCp };
}


export const INTUITION_MISTAKE_CP = 50;

export const INTUITION_REFERENCE_CP = 30;

export interface IntuitionVerdictInput {
  playedUci: string;
  expected: ReadonlySet<string>;
  lossCp: number | null;
}

export function judgeIntuition({
  playedUci,
  expected,
  lossCp,
}: IntuitionVerdictInput): MoveVerdict {
  if (lossCp === null) {
    return expected.has(playedUci)
      ? { correct: true, source: 'server', lossCp }
      : { correct: false, source: 'unchecked', lossCp };
  }
  if (lossCp > INTUITION_MISTAKE_CP) {
    return { correct: false, source: 'engine', lossCp };
  }
  return {
    correct: true,
    source: lossCp <= INTUITION_REFERENCE_CP ? 'engine' : 'tolerance',
    lossCp,
  };
}

export interface EvalVerdict {
  correct: boolean;
  
  score: number;
  
  source: 'engine' | 'stored';
  
  engineCategory: EvalCategoryId | null;
  
  revalidate: boolean;
}


export function judgeEval({
  picked,
  stored,
  engineCategory,
}: {
  picked: EvalCategoryId;
  stored: EvalCategoryId;
  engineCategory: EvalCategoryId | null;
}): EvalVerdict {
  if (engineCategory === null || engineCategory === stored) {
    const score = evalScore(picked, stored);
    return {
      correct: score === 1,
      score,
      source: engineCategory === null ? 'stored' : 'engine',
      engineCategory,
      revalidate: false,
    };
  }

  
  const score = Math.max(evalScore(picked, stored), evalScore(picked, engineCategory));
  return { correct: score === 1, score, source: 'engine', engineCategory, revalidate: true };
}
