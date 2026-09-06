import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import type {
  ChallengeAttempt,
  ChallengeSet,
  LeaderboardEntry,
  LichessPuzzle,
} from '@/api/challenge';
import { currentMockUserId } from '@/mocks/mock-user';



function puzzle(
  puzzleId: string,
  fen: string,
  moves: string,
  rating: number,
  themes: string[] = [],
): LichessPuzzle {
  return { puzzleId, fen, moves, rating, themes };
}

const PUZZLES: LichessPuzzle[] = [
  
  puzzle('demo-mate-1', '6k1/8/6K1/8/8/8/8/4R3 b - - 0 1', 'g8h8 e1e8', 1150, ['mate', 'short']),
  
  puzzle('demo-mate-2', '6k1/8/6K1/8/8/8/8/R7 b - - 0 1', 'g8h8 a1a8', 1100, ['mate', 'backRank']),
  
  puzzle('demo-mate-3', '6k1/8/6K1/8/8/8/8/5R2 b - - 0 1', 'g8h8 f1f8', 1200, ['mate']),
  
  puzzle('demo-promo-1', '8/6P1/8/8/8/8/8/k6K b - - 0 1', 'a1a2 g7g8q', 1000, ['promotion', 'endgame']),
  
  puzzle('demo-promo-2', '8/4P3/8/8/8/8/8/k1K5 b - - 0 1', 'a1a2 e7e8q', 950, ['promotion', 'endgame']),
  
  puzzle(
    'ciPYw',
    '2k5/ppp5/4R1p1/6B1/6K1/6P1/PPP2r2/3r4 b - - 5 28',
    'd1d8 e6e8 c8d7 e8d8',
    1161,
    ['skewer', 'endgame'],
  ),
];

const GROUP_B = '02020202-0202-4202-8202-020202020202';


const DISPLAY_NAMES: Record<string, string> = {
  'dd6146ad-4344-4893-b123-a5051e15102b': 'Лайт Игрок',
  '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a': 'Pro Студент',
  '33333333-3333-4333-8333-333333333333': 'Свободный Игрок',
};


const SEED_LEADERBOARD: Omit<LeaderboardEntry, 'rank'>[] = [
  { userId: 'bbbbbbbb-0000-4000-8000-000000000001', displayName: 'Алексей', groupCode: 'B', correct: 8, errors: 0, timeSpentSeconds: 94 },
  { userId: 'bbbbbbbb-0000-4000-8000-000000000002', displayName: 'Марина', groupCode: 'B', correct: 8, errors: 2, timeSpentSeconds: 121 },
  { userId: 'bbbbbbbb-0000-4000-8000-000000000003', displayName: 'Игорь', groupCode: 'B', correct: 7, errors: 1, timeSpentSeconds: 87 },
  { userId: 'bbbbbbbb-0000-4000-8000-000000000004', displayName: 'Ольга', groupCode: 'B', correct: 5, errors: 3, timeSpentSeconds: 133 },
];

interface StoredAttempt {
  setId: string;
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  finishedAt: string;
}


const attemptsByUser: Record<string, StoredAttempt> = {};

function localDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  const sorted = [...entries].sort(
    (a, b) =>
      b.correct - a.correct ||
      a.errors - b.errors ||
      a.timeSpentSeconds - b.timeSpentSeconds,
  );
  return sorted.map((e, i) => ({ ...e, rank: i + 1 }));
}

export const challengeMock = {
  async today(_date: string, groupId: string): Promise<ChallengeSet> {
    if (groupId !== GROUP_B) {
      
      throw new ApiError('Challenge belongs to another rating group', HTTP_STATUS.FORBIDDEN);
    }
    return {
      id: '02020202-0202-4202-8202-020202020202',
      date: localDate(),
      groupId: GROUP_B,
      puzzles: PUZZLES,
      timeLimitSeconds: 180,
    };
  },

  async leaderboard(_date: string, groupId: string): Promise<LeaderboardEntry[]> {
    const entries: LeaderboardEntry[] = SEED_LEADERBOARD.map((e) => ({ ...e, rank: 0 }));
    const userId = currentMockUserId();
    const attempt = userId ? attemptsByUser[userId] : undefined;
    if (attempt && userId) {
      entries.push({
        userId,
        displayName: DISPLAY_NAMES[userId] ?? 'Игрок',
        groupCode: groupId === GROUP_B ? 'B' : undefined,
        correct: attempt.correct,
        errors: attempt.errors,
        timeSpentSeconds: attempt.timeSpentSeconds,
        rank: 0,
      });
    }
    return sortLeaderboard(entries);
  },

  async submit(input: {
    setId: string;
    correct: number;
    errors: number;
    timeSpentSeconds: number;
  }): Promise<ChallengeAttempt> {
    const userId = currentMockUserId();
    const stored = userId ? attemptsByUser[userId] : undefined;
    if (stored && stored.setId === input.setId) {
      throw new ApiError('Only one challenge attempt allowed', HTTP_STATUS.CONFLICT);
    }
    const attempt: StoredAttempt = {
      setId: input.setId,
      correct: input.correct,
      errors: input.errors,
      timeSpentSeconds: input.timeSpentSeconds,
      finishedAt: new Date().toISOString(),
    };
    if (userId) attemptsByUser[userId] = attempt;
    return {
      id: crypto.randomUUID(),
      setId: input.setId,
      userId: userId ?? undefined,
      correct: input.correct,
      errors: input.errors,
      timeSpentSeconds: input.timeSpentSeconds,
      finishedAt: attempt.finishedAt,
    };
  },
};
