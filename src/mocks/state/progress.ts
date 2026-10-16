import {
  PROGRESS_CATEGORIES,
  type CategoryRatingHistory,
  type DailyRatingChange,
  type LearningQueueItem,
  type ProgressSnapshot,
} from '@/api/progress';
import type { ReviewCounts } from '@/api/review';
import type { SessionAttempt } from '@/api/session';



type Snapshot = ProgressSnapshot;


function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}


function seedHistory(endRating: number): DailyRatingChange[] {
  const points: DailyRatingChange[] = [];
  const count = 14;
  for (let i = 0; i < count; i += 1) {
    const progress = i / (count - 1);
    
    const wobble = Math.sin(i * 1.7) * 18 * (1 - progress * 0.5);
    const target = endRating - Math.round((1 - progress) * 90) + wobble;
    const ratingAfter = Math.max(800, Math.round(target));
    const ratingBefore = i === 0 ? ratingAfter : (points[i - 1]?.ratingAfter ?? ratingAfter);
    const delta = ratingAfter - ratingBefore;
    points.push({
      date: daysAgoIso(count - 1 - i),
      ratingBefore,
      ratingAfter,
      delta,
      ratedPositions: Math.max(1, Math.round(3 + Math.sin(i) * 2)),
    });
  }
  
  const last = points[points.length - 1];
  last.ratingAfter = endRating;
  last.delta = endRating - (points[points.length - 2]?.ratingAfter ?? endRating);
  return points;
}


const CATEGORY_OFFSETS: Record<string, number> = {
  TACTICS: 60,
  CALCULATION: -20,
  STRATEGY: 10,
  DEFENSE: -70,
  ENDGAME: -140,
};


function seedCategories(endRating: number): CategoryRatingHistory[] {
  return PROGRESS_CATEGORIES.map((category) => ({
    category,
    history: seedHistory(endRating + (CATEGORY_OFFSETS[category] ?? 0)),
  }));
}

function snapshot(over: Partial<Snapshot> & Pick<Snapshot, 'trainingRating'>): Snapshot {
  const history = seedHistory(Math.round(over.trainingRating));
  return {
    trainingDays30: 0,
    positions30: 0,
    streak: 0,
    masteredCount: 0,
    readyCount: 0,
    scheduledCount: 0,
    learningQueue: [],
    ratedPositionsCount: history.length,
    history,
    categories: seedCategories(Math.round(over.trainingRating)),
    ...over,
  };
}

const INITIAL: Record<string, Snapshot> = {
  
  'dd6146ad-4344-4893-b123-a5051e15102b': snapshot({
    trainingRating: 1500,
    streak: 3,
    positions30: 34,
    trainingDays30: 18,
    masteredCount: 12,
    readyCount: 2,
    scheduledCount: 1,
  }),
  
  '33333333-3333-4333-8333-333333333333': snapshot({
    trainingRating: 1200,
    streak: 0,
    positions30: 2,
    trainingDays30: 1,
    masteredCount: 0,
  }),
  
  '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a': snapshot({
    trainingRating: 1500,
    streak: 5,
    positions30: 28,
    trainingDays30: 16,
    masteredCount: 9,
    readyCount: 1,
    scheduledCount: 1,
  }),
};


function initialProgressState(): Record<string, Snapshot> {
  return Object.fromEntries(Object.entries(INITIAL).map(([id, s]) => [id, structuredClone(s)]));
}

const state: Record<string, Snapshot> = initialProgressState();


export function resetProgressState(): void {
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, initialProgressState());
}

function fallback(): Snapshot {
  return {
    trainingRating: 1200,
    streak: 0,
    positions30: 0,
    trainingDays30: 0,
    masteredCount: 0,
    readyCount: 0,
    scheduledCount: 0,
    learningQueue: [],
    ratedPositionsCount: 0,
    history: [],
    
    categories: PROGRESS_CATEGORIES.map((category) => ({ category, history: [] })),
  };
}

export function getProgressSnapshot(userId: string | null): Snapshot {
  return userId && state[userId] ? structuredClone(state[userId]) : fallback();
}


export function setReviewCounts(
  userId: string,
  counts: ReviewCounts,
  queue: LearningQueueItem[],
): void {
  const current = state[userId] ? structuredClone(state[userId]) : fallback();
  current.readyCount = counts.readyCount;
  current.scheduledCount = counts.scheduledCount;
  current.learningQueue = queue;
  state[userId] = current;
}


function recordDay(userId: string, ratingDelta: number): void {
  const current = state[userId] ? structuredClone(state[userId]) : fallback();
  const today = daysAgoIso(0);
  const history = current.history ?? [];
  const last = history[history.length - 1];
  const ratingBefore = last?.ratingAfter ?? current.trainingRating;
  const ratingAfter = Math.round(ratingBefore + ratingDelta);
  const existing = history.find((h) => h.date === today);
  if (existing) {
    existing.ratingBefore = ratingBefore;
    existing.ratingAfter = ratingAfter;
    existing.delta = ratingDelta;
    existing.ratedPositions += 1;
  } else {
    history.push({ date: today, ratingBefore, ratingAfter, delta: ratingDelta, ratedPositions: 1 });
  }
  current.trainingRating = ratingAfter;
  current.ratedPositionsCount = history.length;
  current.history = history;
  state[userId] = current;
}


export function applySessionToProgress(userId: string, attempts: SessionAttempt[]): void {
  if (attempts.length === 0) return;
  const current = state[userId] ? structuredClone(state[userId]) : fallback();
  const solved = attempts.filter((a) => a.result !== 'FAILED' && a.result !== 'SKIPPED').length;
  current.trainingDays30 += 1;
  current.positions30 += attempts.length;
  if (solved > 0) {
    current.streak = Math.max(current.streak, 1);
  }
  current.masteredCount += attempts.filter((a) => a.result.startsWith('SOLVED')).length;
  state[userId] = current;
  if (solved > 0) {
    
    recordDay(userId, solved * 3);
  }
}
