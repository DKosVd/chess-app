import type { WeeklyReview } from '@/api/rating';
import { DEMO_POSITION_IDS } from '@/mocks/data/positions';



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
    positionsAttempted: 0,
    independent: 0,
    withError: 0,
    withHelp: 0,
    ratingBefore: 0,
    ratingAfter: 0,
    ratingDelta: 0,
    reviewPositionIds: [],
    demotionRecommended,
    ...over,
  };
}

const SEED_WEEKLY: Record<string, WeeklyReview> = {
  
  [LITE_ID]: weekly(true, {
    trainingDays: 5,
    positionsAttempted: 41,
    independent: 32,
    withError: 5,
    withHelp: 4,
    ratingBefore: 1488,
    ratingAfter: 1500,
    ratingDelta: 12,
    
    reviewPositionIds: DEMO_POSITION_IDS.slice(0, 2),
    groupCode: 'B',
    recommendedTrainer: 'TACTICS',
  }),
  [FREE_ID]: weekly(false, {
    trainingDays: 1,
    positionsAttempted: 3,
    independent: 2,
    withError: 1,
    withHelp: 0,
    ratingBefore: 1200,
    ratingAfter: 1200,
    ratingDelta: 0,
    reviewPositionIds: DEMO_POSITION_IDS.slice(0, 1),
    groupCode: 'D',
  }),
  [PRO_ID]: weekly(false, {
    trainingDays: 6,
    positionsAttempted: 47,
    independent: 39,
    withError: 5,
    withHelp: 3,
    ratingBefore: 1482,
    ratingAfter: 1500,
    ratingDelta: 18,
    groupCode: 'B',
  }),
};

function seedWeeklyByUser(): Record<string, WeeklyReview> {
  return structuredClone(SEED_WEEKLY);
}

const weeklyByUser: Record<string, WeeklyReview> = seedWeeklyByUser();


export function resetRatingState(): void {
  for (const key of Object.keys(weeklyByUser)) delete weeklyByUser[key];
  Object.assign(weeklyByUser, seedWeeklyByUser());
}


export function weeklyReviewFor(userId: string): WeeklyReview {
  return weeklyByUser[userId] ?? weekly(false);
}
