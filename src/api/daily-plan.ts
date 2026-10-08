import { request } from '@/lib/api';
import type { Position, SessionAttempt } from '@/api/session';


export interface DailyPlanBlock {
  topic: string;
  
  themeId: string;
  
  themeCode: string;
  
  positionIds: string[] | null;
  
  positions: Position[] | null;
  coreCount: number;
  
  done: number;
  
  completedPositionIds: string[] | null;
}


export interface DailyPlan {
  date: string;
  groupId: string;
  version: number;
  source: string;
  timeBudget: string;
  focusThemeId: string | null;
  plannedCount: number;
  
  blocks: DailyPlanBlock[] | null;
  visiblePositionIds: string[] | null;
  
  done: number;
  
  progressPercent: number;
  completedPositionIds: string[] | null;
}

export const dailyPlanApi = {
  
  async get(): Promise<DailyPlan> {
    return request<DailyPlan>('/plans/daily');
  },

  
  async recordAttempt(attempt: SessionAttempt): Promise<DailyPlan> {
    return request<DailyPlan>('/attempts', { method: 'POST', body: attempt });
  },
};
