import type { PuzzleAngle, PuzzleCompleteResponse, PuzzleNextResponse } from '@/api/puzzles';




export const PUZZLE_START_RATING = 1500;


export const PUZZLE_RATING_STEP = 12;


const PUZZLE_RATING_DEVIATION = 350;

interface MockPuzzle {
  
  id: string;
  
  angle: PuzzleAngle;
  
  rating: number;
  
  theme: string;
  
  fen: string;
  
  setup: string;
  
  line: string[];
}


const POOL: readonly MockPuzzle[] = [
  {
    id: 'ciPYw',
    angle: 'mix',
    rating: 1520,
    theme: 'mateIn1',
    fen: '6k1/5Q2/6K1/8/8/8/8/8 b - - 0 1',
    setup: 'g8h8',
    line: ['f7g7'],
  },
  {
    id: 'YYGP3',
    angle: 'mix',
    rating: 1710,
    theme: 'backRankMate',
    fen: '6k1/5ppp/8/8/8/8/8/R6K b - - 0 1',
    setup: 'g8h8',
    line: ['a1a8'],
  },
  {
    id: 'Zx9Kp',
    angle: 'endgame',
    rating: 1480,
    theme: 'promotion',
    fen: '8/6P1/8/8/8/8/k6K/8 b - - 0 1',
    setup: 'a2a1',
    line: ['g7g8q'],
  },
];


const ratings = new Map<string, number>();

const cursors = new Map<string, string>();

const played = new Map<string, Set<string>>();


function poolFor(angle: PuzzleAngle): MockPuzzle[] {
  return POOL.filter((puzzle) => angle === 'mix' || puzzle.angle === 'endgame');
}


export function puzzleRating(userId: string): number {
  return ratings.get(userId) ?? PUZZLE_START_RATING;
}


export function puzzleProfile(userId: string): {
  puzzleRating: number;
  puzzleRatingDeviation: number;
  puzzleGames: number;
} {
  return {
    puzzleRating: puzzleRating(userId),
    puzzleRatingDeviation: PUZZLE_RATING_DEVIATION,
    puzzleGames: played.get(userId)?.size ?? 0,
  };
}


export function nextPuzzle(userId: string, angle: PuzzleAngle): PuzzleNextResponse | null {
  const key = `${userId}:${angle}`;
  const pool = poolFor(angle);
  const seen = played.get(userId);

  const current = pool.find((puzzle) => puzzle.id === cursors.get(key));
  if (current && !seen?.has(current.id)) {
    return toResponse(current, angle);
  }

  const fresh = pool.find((puzzle) => !seen?.has(puzzle.id));
  if (!fresh) {
    cursors.delete(key);
    return null;
  }
  cursors.set(key, fresh.id);
  return toResponse(fresh, angle);
}

function toResponse(puzzle: MockPuzzle, angle: PuzzleAngle): PuzzleNextResponse {
  return {
    puzzleId: puzzle.id,
    angle,
    puzzleRating: puzzle.rating,
    puzzleRatingDeviation: PUZZLE_RATING_DEVIATION,
    fen: puzzle.fen,
    
    moves: [puzzle.setup, ...puzzle.line].join(' '),
    theme: puzzle.theme,
    opening: null,
    ratingKind: 'theme',
    ratingTag: puzzle.theme,
  };
}


export function completePuzzle(
  userId: string,
  puzzleId: string,
  win: boolean,
): PuzzleCompleteResponse | null {
  if (!POOL.some((puzzle) => puzzle.id === puzzleId)) return null;

  const seen = played.get(userId) ?? new Set<string>();
  if (seen.has(puzzleId)) {
    return {
      applied: false,
      win,
      puzzleId,
      puzzleRating: puzzleRating(userId),
      ratingDelta: null,
    };
  }

  seen.add(puzzleId);
  played.set(userId, seen);
  const ratingDelta = win ? PUZZLE_RATING_STEP : -PUZZLE_RATING_STEP;
  const rating = puzzleRating(userId) + ratingDelta;
  ratings.set(userId, rating);

  return { applied: true, win, puzzleId, puzzleRating: rating, ratingDelta };
}


export function resetPuzzleState(): void {
  ratings.clear();
  cursors.clear();
  played.clear();
}
