import { request, USE_MOCKS } from '@/lib/api';
import { challengeMock } from '@/mocks/challenge-mock';
import { getAccessToken } from '@/features/auth/auth-store';




export interface LichessPuzzle {
  puzzleId: string;
  fen: string;
  moves: string;
  rating: number;
  ratingDeviation?: number | null;
  popularity?: number | null;
  nbPlays?: number | null;
  themes?: string[];
  gameUrl?: string | null;
  openingTags?: string | null;
}


export interface ChallengeSet {
  id: string;
  date: string;
  groupId: string;
  puzzles: LichessPuzzle[];
  timeLimitSeconds: number;
}


export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  groupId?: string;
  groupCode?: string;
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  rank: number;
}


export interface ChallengeAttempt {
  id: string;
  setId: string;
  userId?: string;
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  finishedAt?: string;
}

export const challengeApi = {
  
  async today(date: string, groupId: string): Promise<ChallengeSet> {
    return USE_MOCKS
      ? challengeMock.today(date, groupId)
      : request<ChallengeSet>(
          `/challenge/today?date=${encodeURIComponent(date)}&groupId=${encodeURIComponent(groupId)}`,
          { token: getAccessToken() },
        );
  },

  
  async leaderboard(date: string, groupId: string): Promise<LeaderboardEntry[]> {
    return USE_MOCKS
      ? challengeMock.leaderboard(date, groupId)
      : request<LeaderboardEntry[]>(
          `/challenge/leaderboard?date=${encodeURIComponent(date)}&groupId=${encodeURIComponent(groupId)}`,
          { token: getAccessToken() },
        );
  },

  
  async submit(input: {
    setId: string;
    correct: number;
    errors: number;
    timeSpentSeconds: number;
  }): Promise<ChallengeAttempt> {
    return USE_MOCKS
      ? challengeMock.submit(input)
      : request<ChallengeAttempt>('/challenge/submit', {
          method: 'POST',
          body: input,
          token: getAccessToken(),
        });
  },
};
