import type { LichessPuzzleCard } from '@/api/challenge';
import type { PuzzleRatings, PuzzleTagRating } from '@/api/profile';
import type {
  PuzzleAngle,
  PuzzleCatalogEntry,
  PuzzleCatalogResponse,
  PuzzleCompleteResponse,
  PuzzleFilter,
  PuzzleNextResponse,
} from '@/api/puzzles';




export const PUZZLE_START_RATING = 1500;


export const PUZZLE_RATING_STEP = 12;


const PUZZLE_RATING_DEVIATION = 350;

interface MockPuzzle {
  
  id: string;
  
  angle: PuzzleAngle;
  
  rating: number;
  
  theme: string;
  
  opening: string;
  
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
    opening: 'Italian_Game',
    fen: '6k1/5Q2/6K1/8/8/8/8/8 b - - 0 1',
    setup: 'g8h8',
    line: ['f7g7'],
  },
  {
    id: 'YYGP3',
    angle: 'mix',
    rating: 1710,
    theme: 'backRankMate',
    opening: 'Sicilian_Defense',
    fen: '6k1/5ppp/8/8/8/8/8/R6K b - - 0 1',
    setup: 'g8h8',
    line: ['a1a8'],
  },
  {
    id: 'Zx9Kp',
    angle: 'endgame',
    rating: 1480,
    theme: 'promotion',
    opening: 'King_and_Pawn_Endgame',
    fen: '8/6P1/8/8/8/8/k6K/8 b - - 0 1',
    setup: 'a2a1',
    line: ['g7g8q'],
  },
  {
    
    
    id: '80MNJ',
    angle: 'mix',
    rating: 1082,
    theme: 'quietMove',
    opening: 'King_and_Pawn_Endgame',
    fen: '8/1p6/1Kp1k3/8/4BP2/8/7p/8 w - - 2 47',
    setup: 'b6b7',
    line: ['c6c5', 'b7b6', 'c5c4', 'b6c5', 'c4c3'],
  },
];


export const TWO_MATE_CARD: LichessPuzzleCard = {
  puzzleId: 'twoM8',
  fen: '6k1/5ppp/8/8/8/8/1R6/R5K1 b - - 0 1',
  moves: 'g8h8 a1a8',
  rating: 1600,
};


export function puzzleCards(): LichessPuzzleCard[] {
  return POOL.map(({ id, fen, setup, line, rating }) => ({
    puzzleId: id,
    fen,
    moves: [setup, ...line].join(' '),
    rating,
  }));
}


const CATALOG_THEMES: readonly PuzzleCatalogEntry[] = [
  { key: 'mateIn1', count: 412 },
  { key: 'fork', count: 388 },
  { key: 'pin', count: 301 },
  { key: 'hangingPiece', count: 288 },
  { key: 'mateIn2', count: 264 },
  { key: 'endgame', count: 231 },
  { key: 'backRankMate', count: 187 },
  { key: 'skewer', count: 164 },
  { key: 'discoveredAttack', count: 152 },
  { key: 'sacrifice', count: 141 },
  { key: 'promotion', count: 128 },
  { key: 'quietMove', count: 117 },
  { key: 'deflection', count: 96 },
  { key: 'attraction', count: 84 },
  { key: 'trappedPiece', count: 76 },
  { key: 'capturingDefender', count: 69 },
  { key: 'doubleCheck', count: 58 },
  { key: 'smotheredMate', count: 44 },
  { key: 'zugzwang', count: 31 },
  { key: 'underPromotion', count: 12 },
];

const CATALOG_OPENINGS: readonly PuzzleCatalogEntry[] = [
  { key: 'Sicilian_Defense', count: 210 },
  { key: 'Italian_Game', count: 156 },
  { key: 'French_Defense', count: 121 },
  { key: 'Queens_Gambit_Declined', count: 108 },
  { key: 'Kings_Indian_Defense', count: 97 },
  { key: 'Ruy_Lopez', count: 88 },
  { key: 'Scandinavian_Defense', count: 61 },
  { key: 'Kings_Gambit_Accepted', count: 42 },
  { key: 'King_and_Pawn_Endgame', count: 38 },
  { key: 'Rook_Endgame', count: 27 },
];


const PUZZLE_SEED_TAGS: readonly PuzzleTagRating[] = [
  { kind: 'theme', tag: 'endgame', rating: 2311, deviation: 58, volatility: 0.06, games: 48 },
  { kind: 'theme', tag: 'mateIn1', rating: 1470, deviation: 74, volatility: 0.06, games: 21 },
  { kind: 'theme', tag: 'fork', rating: 1405, deviation: 157, volatility: 0.06, games: 5 },
  { kind: 'theme', tag: 'backRankMate', rating: 1380, deviation: 193, volatility: 0.06, games: 3 },
  { kind: 'theme', tag: 'promotion', rating: 1480, deviation: 210, volatility: 0.06, games: 3 },
  { kind: 'theme', tag: 'quietMove', rating: 1485, deviation: 335, volatility: 0.06, games: 3 },
  {
    kind: 'opening',
    tag: 'Italian_Game',
    rating: 1560,
    deviation: 120,
    volatility: 0.06,
    games: 9,
  },
  {
    kind: 'opening',
    tag: 'Sicilian_Defense',
    rating: 1620,
    deviation: 90,
    volatility: 0.06,
    games: 12,
  },
];


export const PUZZLE_SEED_GAMES = PUZZLE_SEED_TAGS.reduce((sum, row) => sum + row.games, 0);


function tagKey(kind: string, tag: string): string {
  return `${kind}:${tag}`;
}


function seededRow(tag: string, kind: string): PuzzleTagRating | undefined {
  return PUZZLE_SEED_TAGS.find((row) => row.tag === tag && row.kind === kind);
}


export function puzzleCatalog(q = ''): PuzzleCatalogResponse {
  const term = q.trim().toLowerCase();
  
  
  const keep = (entries: readonly PuzzleCatalogEntry[]) =>
    entries.map((entry) => {
      const row = seededRow(entry.key, 'theme') ?? seededRow(entry.key, 'opening');
      return row
        ? {
            ...entry,
            rating: row.rating,
            ratingDeviation: row.deviation,
            games: row.games,
          }
        : entry;
    });
  const byTerm = (entries: readonly PuzzleCatalogEntry[]) =>
    term ? entries.filter((entry) => entry.key.toLowerCase().includes(term)) : entries;
  return { themes: keep(byTerm(CATALOG_THEMES)), openings: keep(byTerm(CATALOG_OPENINGS)) };
}


const ratings = new Map<string, number>();

const cursors = new Map<string, string>();

const played = new Map<string, Map<string, boolean>>();


function poolFor(angle: PuzzleAngle, filter: PuzzleFilter = {}): MockPuzzle[] {
  if (filter.theme) return POOL.filter((puzzle) => puzzle.theme === filter.theme);
  if (filter.opening) return POOL.filter((puzzle) => puzzle.opening === filter.opening);
  return POOL.filter((puzzle) => angle === 'mix' || puzzle.angle === 'endgame');
}


export function poolKeyOf(angle: PuzzleAngle, filter: PuzzleFilter = {}): string {
  if (filter.theme) return `t:${filter.theme}`;
  if (filter.opening) return `o:${filter.opening}`;
  return angle;
}


export function puzzleRating(userId: string): number {
  return ratings.get(userId) ?? PUZZLE_START_RATING;
}


export function puzzleProfile(userId: string): { puzzles: PuzzleRatings } {
  const games = played.get(userId) ?? new Map<string, boolean>();
  
  const byTag = new Map<string, PuzzleTagRating>(
    PUZZLE_SEED_TAGS.map((row) => [tagKey(row.kind, row.tag), { ...row }]),
  );

  for (const [puzzleId, win] of games) {
    const puzzle = POOL.find((item) => item.id === puzzleId);
    if (!puzzle) continue;
    for (const [kind, tag] of [
      ['theme', puzzle.theme],
      ['opening', puzzle.opening],
    ] as const) {
      const row = byTag.get(tagKey(kind, tag)) ?? {
        kind,
        tag,
        rating: PUZZLE_START_RATING,
        deviation: PUZZLE_RATING_DEVIATION,
        volatility: 0.06,
        games: 0,
      };
      byTag.set(tagKey(kind, tag), {
        ...row,
        rating: row.rating + (win ? PUZZLE_RATING_STEP : -PUZZLE_RATING_STEP),
        games: row.games + 1,
      });
    }
  }

  
  const tags = [...byTag.values()].sort(
    (a, b) => b.games - a.games || a.tag.localeCompare(b.tag) || a.kind.localeCompare(b.kind),
  );

  return {
    puzzles: {
      rating: puzzleRating(userId),
      ratingDeviation: PUZZLE_RATING_DEVIATION,
      
      games: PUZZLE_SEED_GAMES + games.size,
      tags,
    },
  };
}


export function nextPuzzle(
  userId: string,
  angle: PuzzleAngle,
  filter: PuzzleFilter = {},
): PuzzleNextResponse | null {
  const pool = poolFor(angle, filter);
  const key = `${userId}:${poolKeyOf(angle, filter)}`;
  const seen = played.get(userId);

  const current = pool.find((puzzle) => puzzle.id === cursors.get(key));
  if (current && !seen?.has(current.id)) {
    return toResponse(current, poolKeyOf(angle, filter), userId);
  }

  const fresh = pool.find((puzzle) => !seen?.has(puzzle.id));
  if (!fresh) {
    cursors.delete(key);
    return null;
  }
  cursors.set(key, fresh.id);
  return toResponse(fresh, poolKeyOf(angle, filter), userId);
}


function pathRating(userId: string, poolKeyValue: string): number {
  const tags = puzzleProfile(userId).puzzles.tags;
  const pick = (tag: string, kind: string) =>
    tags.find((row) => row.tag === tag && row.kind === kind)?.rating;
  if (poolKeyValue.startsWith('t:')) {
    return pick(poolKeyValue.slice(2), 'theme') ?? puzzleRating(userId);
  }
  if (poolKeyValue.startsWith('o:')) {
    return pick(poolKeyValue.slice(2), 'opening') ?? puzzleRating(userId);
  }
  return poolKeyValue === 'endgame'
    ? (pick('endgame', 'theme') ?? puzzleRating(userId))
    : puzzleRating(userId);
}

function toResponse(puzzle: MockPuzzle, angle: string, userId: string): PuzzleNextResponse {
  return {
    puzzleId: puzzle.id,
    angle,
    
    puzzleRating: pathRating(userId, angle),
    puzzleRatingDeviation: PUZZLE_RATING_DEVIATION,
    fen: puzzle.fen,
    
    moves: [puzzle.setup, ...puzzle.line].join(' '),
    theme: puzzle.theme,
    opening: puzzle.opening,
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

  const seen = played.get(userId) ?? new Map<string, boolean>();
  if (seen.has(puzzleId)) {
    const puzzle = POOL.find((item) => item.id === puzzleId)!;
    return {
      applied: false,
      win,
      puzzleId,
      puzzleRating: puzzleRating(userId),
      ratingDelta: null,
      ratingKind: 'theme',
      ratingTag: puzzle.theme,
      tagRating: puzzleProfile(userId).puzzles.tags.find((row) => row.tag === puzzle.theme)?.rating,
      tagRatingDelta: null,
    };
  }

  seen.set(puzzleId, win);
  played.set(userId, seen);
  const ratingDelta = win ? PUZZLE_RATING_STEP : -PUZZLE_RATING_STEP;
  const rating = puzzleRating(userId) + ratingDelta;
  ratings.set(userId, rating);
  
  const puzzle = POOL.find((item) => item.id === puzzleId)!;
  const tagRating = puzzleProfile(userId).puzzles.tags.find(
    (row) => row.tag === puzzle.theme && row.kind === 'theme',
  )?.rating;

  return {
    applied: true,
    win,
    puzzleId,
    puzzleRating: rating,
    ratingDelta,
    ratingKind: 'theme',
    ratingTag: puzzle.theme,
    tagRating,
    tagRatingDelta: ratingDelta,
  };
}


export function resetPuzzleState(): void {
  ratings.clear();
  cursors.clear();
  played.clear();
}
