import { request } from '@/lib/api';


export const PROGRESS_CATEGORIES = [
  'TACTICS',
  'CALCULATION',
  'STRATEGY',
  'DEFENSE',
  'ENDGAME',
] as const;


export type ProgressCategory = (typeof PROGRESS_CATEGORIES)[number];


export interface DailyRatingChange {
  
  date: string;
  ratingBefore: number;
  ratingAfter: number;
  delta: number;
  ratedPositions: number;
}


export interface CategoryRatingHistory {
  category: string;
  history: DailyRatingChange[];
}


export interface ThemeRatingHistory {
  themeId: string;
  themeCode: string;
  themeName: string;
  history: DailyRatingChange[];
}


export interface LearningQueueItem {
  positionId: string;
  reviewStatus: 'READY' | 'SCHEDULED';
  nextReviewAt: string | null;
  failures: number;
  independentSolves: number;
  hintsUsed: number;
}


export interface ProgressSnapshot {
  trainingDays30: number;
  positions30: number;
  streak: number;
  trainingRating: number;
  ratedPositionsCount: number;
  masteredCount: number;
  
  readyCount: number;
  scheduledCount: number;
  
  learningQueue: LearningQueueItem[];
  
  history: DailyRatingChange[];
  
  categories?: CategoryRatingHistory[];
  
  themes?: ThemeRatingHistory[];
}

export const progressApi = {
  async get(): Promise<ProgressSnapshot> {
    return request<ProgressSnapshot>('/progress');
  },
};
