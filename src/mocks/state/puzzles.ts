import type { PuzzleAngle, PuzzleCompleteResponse, PuzzleNextResponse } from '@/api/puzzles';
import { DEMO_POSITIONS } from '@/mocks/data/positions';




export const PUZZLE_START_RATING = 1500;


export const PUZZLE_RATING_STEP = 12;


const PUZZLE_RATING_DEVIATION = 350;

interface MockPuzzle {
  
  id: string;
  
  angle: PuzzleAngle;
  
  rating: number;
  
  positionId: string;
}


const POOL: readonly MockPuzzle[] = [
  {
    id: 'ciPYw',
    angle: 'mix',
    rating: 1520,
    positionId: 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111',
  },
  {
    id: 'YYGP3',
    angle: 'mix',
    rating: 1710,
    positionId: 'aaaaaaaa-bbbb-4ccc-8ddd-444444444444',
  },
  {
    id: 'Zx9Kp',
    angle: 'endgame',
    rating: 1480,
    positionId: 'aaaaaaaa-bbbb-4ccc-8ddd-333333333333',
  },
];


const ratings = new Map<string, number>();

const cursors = new Map<string, string>();

const played = new Map<string, Set<string>>();


function positionOf(positionId: string) {
  const position = DEMO_POSITIONS.find((item) => item.id === positionId);
  if (!position) throw new Error(`Mock puzzle position ${positionId} is missing`);
  return position;
}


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
    position: positionOf(puzzle.positionId),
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
