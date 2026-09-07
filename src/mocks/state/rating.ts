import type { RatingChange, RatingMeResponse, WeeklyReview } from '@/api/rating';
import { getProgressSnapshot } from './progress';



interface RatingStore {
  history: RatingChange[];
  weekly: WeeklyReview;
}


function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}T12:00:00Z`;
}


function seedHistory(total: number, endRating: number): RatingChange[] {
  const points: RatingChange[] = [];
  const count = 14;
  for (let i = 0; i < count; i += 1) {
    const progress = i / (count - 1);
    
    const wobble = Math.sin(i * 1.7) * 18 * (1 - progress * 0.5);
    const target = endRating - Math.round((1 - progress) * 90) + wobble;
    const ratingAfter = Math.max(800, Math.round(target));
    const ratingBefore = i === 0 ? ratingAfter : (points[i - 1]?.ratingAfter ?? ratingAfter);
    const delta = ratingAfter - ratingBefore;
    points.push({
      positionId: total > 0 ? `rating-${i}` : undefined,
      ratingBefore,
      ratingAfter,
      delta,
      actual: 0,
      at: daysAgoIso(count - 1 - i),
    });
  }
  
  const last = points[points.length - 1];
  last.ratingAfter = endRating;
  last.delta = endRating - (points[points.length - 2]?.ratingAfter ?? endRating);
  return points;
}

const LITE_ID = 'dd6146ad-4344-4893-b123-a5051e15102b';
const FREE_ID = '33333333-3333-4333-8333-333333333333';
const PRO_ID = '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a';


function thisMonday(): string {
  const d = new Date();
  const day = d.getDay() || 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - day + 1);
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const dayN = String(monday.getDate()).padStart(2, '0');
  return `${y}-${m}-${dayN}`;
}

function weekly(demotionRecommended: boolean, over: Partial<WeeklyReview> = {}): WeeklyReview {
  return {
    weekStart: thisMonday(),
    trainingDays: 0,
    positionsDone: 0,
    solvedPercent: 0,
    ratingDelta: 0,
    demotionRecommended,
    ...over,
  };
}

const seedByUser: Record<string, Omit<RatingStore, 'history'> & { endRating: number }> = {
  
  [LITE_ID]: {
    endRating: 1500,
    weekly: weekly(true, {
      trainingDays: 5,
      positionsDone: 41,
      solvedPercent: 78,
      ratingDelta: 12,
    }),
  },
  [FREE_ID]: {
    endRating: 1200,
    weekly: weekly(false, {
      trainingDays: 1,
      positionsDone: 3,
      solvedPercent: 66,
      ratingDelta: 0,
    }),
  },
  [PRO_ID]: {
    endRating: 1500,
    weekly: weekly(false, {
      trainingDays: 6,
      positionsDone: 47,
      solvedPercent: 84,
      ratingDelta: 18,
    }),
  },
};

function recordFor(userId: string): RatingStore {
  const seed = seedByUser[userId];
  if (!seed) {
    return {
      history: [],
      weekly: weekly(false),
    };
  }
  return {
    history: seedHistory(0, seed.endRating),
    weekly: seed.weekly,
  };
}


export function ratingMeFor(userId: string): RatingMeResponse {
  const record = recordFor(userId);
  const trainingRating = Math.round(getProgressSnapshot(userId).trainingRating);
  return {
    trainingRating,
    ratedPositionsCount: record.history.length,
    history: record.history,
  };
}


export function weeklyReviewFor(userId: string): WeeklyReview {
  return recordFor(userId).weekly;
}
