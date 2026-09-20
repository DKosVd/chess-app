import { request } from '@/lib/api';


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
  reviewStatus: 'DUE' | 'LEARNING';
  
  playNow: boolean;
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
  
  dueReviewCount: number;
  
  duePlayNowCount: number;
  
  learningPlayNowCount: number;
  
  dueCount: number;
  
  learningCount: number;
  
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
