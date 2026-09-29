import type {
  ChallengeAttempt,
  ChallengeSet,
  LichessPuzzleCard,
  LeaderboardEntry,
} from '@/api/challenge';
import { TWO_MATE_CARD, puzzleCards } from '@/mocks/state/puzzles';
import { uuid } from '@/mocks/uuid';




const PUZZLES: LichessPuzzleCard[] = [...puzzleCards(), TWO_MATE_CARD];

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
  id: string;
  date: string;
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  finishedAt: string;
}


const attemptsByDate = new Map<string, StoredAttempt>();

const attemptKey = (userId: string, date: string) => `${userId}:${date}`;


export function resetChallengeState(): void {
  attemptsByDate.clear();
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


export function challengeLeaderboard(userId: string, date = localDate()): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = SEED_LEADERBOARD.map((e) => ({ ...e, rank: 0 }));
  const attempt = attemptsByDate.get(attemptKey(userId, date));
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


function isBetter(next: Omit<StoredAttempt, 'id' | 'date' | 'finishedAt'>, current: StoredAttempt) {
  if (next.correct !== current.correct) return next.correct > current.correct;
  if (next.errors !== current.errors) return next.errors < current.errors;
  return next.timeSpentSeconds < current.timeSpentSeconds;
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
  const key = attemptKey(userId, date);
  const stored = attemptsByDate.get(key);
  const next = {
    correct: input.correct,
    errors: input.errors,
    timeSpentSeconds: input.timeSpentSeconds,
  };

  
  const attempt: StoredAttempt =
    stored && !isBetter(next, stored)
      ? stored
      : {
          id: stored?.id ?? uuid(),
          date,
          ...next,
          finishedAt: new Date().toISOString(),
        };
  attemptsByDate.set(key, attempt);

  return { ...attempt, userId };
}
