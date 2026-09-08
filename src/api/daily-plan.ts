import { request } from '@/lib/api';
import type { Position, SessionAttempt } from '@/api/session';


export interface DailyPlanBlock {
  topic: string;
  
  themeId: string;
  
  themeCode: string;
  positionIds: string[];
  coreCount: number;
  
  done: number;
  completedPositionIds: string[];
}


export interface DailyPlan {
  date: string;
  groupId: string;
  version: number;
  source: string;
  timeBudget: string;
  focusThemeId: string | null;
  plannedCount: number;
  blocks: DailyPlanBlock[];
  visiblePositionIds: string[];
  
  done: number;
  
  progressPercent: number;
  completedPositionIds: string[];
}


export interface NextTaskResponse {
  themeId: string;
  themeCode: string;
  themeName: string;
  position: Position;
}

export const dailyPlanApi = {
  
  async get(): Promise<DailyPlan> {
    return request<DailyPlan>('/plans/daily');
  },

  
  async next(themeId: string): Promise<NextTaskResponse> {
    return request<NextTaskResponse>(`/tasks/next?themeId=${encodeURIComponent(themeId)}`);
  },

  
  async recordAttempt(attempt: SessionAttempt): Promise<void> {
    await request<void>('/attempts', { method: 'POST', body: attempt });
  },
};
