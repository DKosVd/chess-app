import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';
import type { Position } from '@/api/session';




export interface ChallengeSet {
  date: string;
  puzzles: Position[];
  timeLimitSeconds?: number;
}


export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  rank: number;
}


export interface ChallengeAttempt {
  id: string;
  date: string;
  userId?: string;
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  finishedAt?: string;
}

export const challengeApi = {
  
  async today(): Promise<ChallengeSet> {
    return request<ChallengeSet>('/challenge', { token: getAccessToken() });
  },

  
  async leaderboard(date?: string): Promise<LeaderboardEntry[]> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return request<LeaderboardEntry[]>(`/challenge/leaderboard${qs}`, {
      token: getAccessToken(),
    });
  },

  
  async submit(input: {
    date?: string;
    correct: number;
    errors: number;
    timeSpentSeconds: number;
  }): Promise<ChallengeAttempt> {
    return request<ChallengeAttempt>('/challenge/submit', {
      method: 'POST',
      body: input,
      token: getAccessToken(),
    });
  },
};
