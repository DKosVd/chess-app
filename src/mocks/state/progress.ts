import type { ProgressSnapshot } from '@/api/progress';
import type { SessionAttempt } from '@/api/session';



type Snapshot = ProgressSnapshot;

const INITIAL: Record<string, Snapshot> = {
  
  'dd6146ad-4344-4893-b123-a5051e15102b': {
    trainingRating: 1500,
    streak: 3,
    positions30: 34,
    trainingDays30: 18,
    masteredCount: 12,
    dueReviewCount: 2,
  },
  
  '33333333-3333-4333-8333-333333333333': {
    trainingRating: 1200,
    streak: 0,
    positions30: 2,
    trainingDays30: 1,
    masteredCount: 0,
    dueReviewCount: 0,
  },
  
  '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a': {
    trainingRating: 1500,
    streak: 5,
    positions30: 28,
    trainingDays30: 16,
    masteredCount: 9,
    dueReviewCount: 1,
  },
};

const state: Record<string, Snapshot> = Object.fromEntries(
  Object.entries(INITIAL).map(([id, s]) => [id, { ...s }]),
);

function fallback(): Snapshot {
  return {
    trainingRating: 1200,
    streak: 0,
    positions30: 0,
    trainingDays30: 0,
    masteredCount: 0,
    dueReviewCount: 0,
  };
}

export function getProgressSnapshot(userId: string | null): Snapshot {
  return userId && state[userId] ? { ...state[userId] } : fallback();
}


export function setDueReviewCount(userId: string, count: number): void {
  const current = state[userId] ? { ...state[userId] } : fallback();
  current.dueReviewCount = count;
  state[userId] = current;
}


export function applySessionToProgress(userId: string, attempts: SessionAttempt[]): void {
  if (attempts.length === 0) return;
  const current = state[userId] ? { ...state[userId] } : fallback();
  const solved = attempts.filter(
    (a) => a.result !== 'FAILED' && a.result !== 'SKIPPED',
  ).length;
  current.trainingDays30 += 1;
  current.positions30 += attempts.length;
  if (solved > 0) {
    current.streak = Math.max(current.streak, 1);
  }
  current.masteredCount += attempts.filter((a) => a.result.startsWith('SOLVED')).length;
  state[userId] = current;
}
