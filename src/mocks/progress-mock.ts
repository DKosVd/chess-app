import { getAccessToken } from '@/features/auth/auth-store';
import type { ProgressSnapshot } from '@/api/progress';



type Snapshot = ProgressSnapshot;

const BY_USER: Record<string, Snapshot> = {
  
  'dd6146ad-4344-4893-b123-a5051e15102b': {
    trainingRating: 1500,
    streak: 3,
    positions30: 34,
    trainingDays30: 18,
    masteredCount: 12,
    dueReviewCount: 4,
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
    dueReviewCount: 3,
  },
};

function userIdFromToken(): string | null {
  const token = getAccessToken();
  if (!token) return null;
  const id = token.replace(/^access\./, '');
  return id && token !== id ? id : null;
}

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

export const progressMock = {
  async get(): Promise<Snapshot> {
    const userId = userIdFromToken();
    return (userId && BY_USER[userId]) || fallback();
  },
};
