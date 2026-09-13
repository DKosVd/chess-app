import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import type { ChallengeAttempt, ChallengeSet, LeaderboardEntry } from '@/api/challenge';
import type { Position } from '@/api/session';
import { DEMO_POSITIONS } from '@/mocks/data/positions';
import { uuid } from '@/mocks/uuid';



const PUZZLES: Position[] = DEMO_POSITIONS;

const DISPLAY_NAMES: Record<string, string> = {
  'dd6146ad-4344-4893-b123-a5051e15102b': 'Лайт Игрок',
  '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a': 'Pro Студент',
  '33333333-3333-4333-8333-333333333333': 'Свободный Игрок',
};


const SEED_LEADERBOARD: Omit<LeaderboardEntry, 'rank'>[] = [
  {
    userId: 'bbbbbbbb-0000-4000-8000-000000000001',
    displayName: 'Алексей',
    correct: 8,
    errors: 0,
    timeSpentSeconds: 94,
  },
  {
    userId: 'bbbbbbbb-0000-4000-8000-000000000002',
    displayName: 'Марина',
    correct: 8,
    errors: 2,
    timeSpentSeconds: 121,
  },
  {
    userId: 'bbbbbbbb-0000-4000-8000-000000000003',
    displayName: 'Игорь',
    correct: 7,
    errors: 1,
    timeSpentSeconds: 87,
  },
  {
    userId: 'bbbbbbbb-0000-4000-8000-000000000004',
    displayName: 'Ольга',
    correct: 5,
    errors: 3,
    timeSpentSeconds: 133,
  },
];

interface StoredAttempt {
  date: string;
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  finishedAt: string;
}


const attemptsByUser: Record<string, StoredAttempt> = {};


export function resetChallengeState(): void {
  for (const key of Object.keys(attemptsByUser)) delete attemptsByUser[key];
}

function localDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  const sorted = [...entries].sort(
    (a, b) =>
      b.correct - a.correct || a.errors - b.errors || a.timeSpentSeconds - b.timeSpentSeconds,
  );
  return sorted.map((e, i) => ({ ...e, rank: i + 1 }));
}


export function todayChallengeSet(): ChallengeSet {
  return {
    date: localDate(),
    puzzles: PUZZLES,
    timeLimitSeconds: 600,
  };
}


export function challengeLeaderboard(userId: string): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = SEED_LEADERBOARD.map((e) => ({ ...e, rank: 0 }));
  const attempt = attemptsByUser[userId];
  if (attempt) {
    entries.push({
      userId,
      displayName: DISPLAY_NAMES[userId] ?? 'Игрок',
      correct: attempt.correct,
      errors: attempt.errors,
      timeSpentSeconds: attempt.timeSpentSeconds,
      rank: 0,
    });
  }
  return sortLeaderboard(entries);
}


export function submitChallengeAttempt(
  userId: string,
  input: {
    date?: string;
    correct: number;
    errors: number;
    timeSpentSeconds: number;
  },
): ChallengeAttempt {
  const date = input.date ?? localDate();
  const stored = attemptsByUser[userId];
  if (stored && stored.date === date) {
    throw new ApiError('Only one challenge attempt allowed', HTTP_STATUS.CONFLICT);
  }
  const attempt: StoredAttempt = {
    date,
    correct: input.correct,
    errors: input.errors,
    timeSpentSeconds: input.timeSpentSeconds,
    finishedAt: new Date().toISOString(),
  };
  attemptsByUser[userId] = attempt;
  return {
    id: uuid(),
    date,
    userId,
    correct: input.correct,
    errors: input.errors,
    timeSpentSeconds: input.timeSpentSeconds,
    finishedAt: attempt.finishedAt,
  };
}
