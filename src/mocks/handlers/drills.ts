import { http, HttpResponse } from 'msw';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import {
  DRILL_COLOR_PARAM,
  DRILL_FAMILY_PARAM,
  DRILL_PLAYER_MIN_QUERY,
  DRILL_OPENING_PARAM,
  DRILL_PLAYER_PARAM,
  DRILL_RESULT_PARAM,
  DRILL_FEN_PARAM,
  STORM_DRILL_KINDS,
  type DrillAttemptBody,
  type DrillColor,
  type DrillResult,
  type DrillKind,
  type DrillMode,
} from '@/api/drills';
import { OPENINGS } from '@/mocks/data/openings';
import {
  drillById,
  drillStormLeaderboard,
  nextDrills,
  recordDrillAttempt,
  searchDrillPlayers,
  submitDrillStorm,
} from '@/mocks/state/drills';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';
import { normalizeFen } from '@/features/board/utils/chess-utils';


function sameName(left: string, right: string): boolean {
  return left.toLowerCase() === right.toLowerCase();
}



const KINDS: readonly DrillKind[] = ['EVAL', 'GUESS', 'QUIET', 'INTUITION'];

function isKind(value: string): value is DrillKind {
  return (KINDS as readonly string[]).includes(value);
}


function kindFromPath(value: string): DrillKind | null {
  const upper = value.toUpperCase();
  return isKind(upper) ? upper : null;
}


function filterValue(raw: string | null): string | undefined {
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}



const DRILL_RESULTS: readonly DrillResult[] = ['WIN', 'LOSS', 'DRAW'];

function isAttemptBody(body: Record<string, unknown>): boolean {
  if (Object.keys(body).length === 0) return true;
  if (typeof body.correct === 'boolean') return true;
  if (typeof body.score === 'number') return true;
  return (
    typeof body.yourGoodMoves === 'number' &&
    typeof body.playerGoodMoves === 'number' &&
    typeof body.sameMoves === 'number' &&
    typeof body.movesPlayed === 'number'
  );
}

export const drillHandlers = [
  http.get('/api/v1/drills/players', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();

    const params = new URL(request.url).searchParams;
    const query = params.get('q') ?? '';
    
    if (query.trim().length < DRILL_PLAYER_MIN_QUERY) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'q must be at least 2 characters');
    }
    const limit = Number(params.get('limit') ?? 20);
    return HttpResponse.json(searchDrillPlayers(query, Number.isFinite(limit) ? limit : 20));
  }),

  http.get('/api/v1/drills/:id', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();

    
    
    const item = drillById(String(params.id));
    if (!item) return jsonError(HTTP_STATUS.NOT_FOUND, 'Unknown drill');
    return HttpResponse.json(item);
  }),

  http.get('/api/v1/drills/:kind/next', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();

    const kind = kindFromPath(String(params.kind));
    if (!kind) return jsonError(HTTP_STATUS.BAD_REQUEST, 'Unknown drill kind');

    const searchParams = new URL(request.url).searchParams;
    const modeParam = searchParams.get('mode') ?? 'single';
    if (modeParam !== 'single' && modeParam !== 'storm') {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Unknown mode');
    }
    const mode = modeParam as DrillMode;
    
    if (mode === 'storm' && kind === 'GUESS') {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'GUESS does not support storm');
    }

    
    
    const colorParam = filterValue(searchParams.get(DRILL_COLOR_PARAM));
    if (colorParam && colorParam !== 'w' && colorParam !== 'b') {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'color must be w or b');
    }
    
    
    const color: DrillColor | undefined =
      colorParam === 'w' || colorParam === 'b' ? colorParam : undefined;

    
    
    const resultParam = filterValue(searchParams.get(DRILL_RESULT_PARAM))?.toUpperCase();
    if (resultParam && !DRILL_RESULTS.includes(resultParam as DrillResult)) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'result must be WIN, LOSS or DRAW');
    }
    const result =
      resultParam && DRILL_RESULTS.includes(resultParam as DrillResult)
        ? (resultParam as DrillResult)
        : undefined;

    
    
    
    const fenParam = filterValue(searchParams.get(DRILL_FEN_PARAM));
    const fen = fenParam ? (normalizeFen(fenParam) ?? undefined) : undefined;
    if (fenParam && !fen) return jsonError(HTTP_STATUS.BAD_REQUEST, 'fen is not a position');

    
    
    
    const familyParam = filterValue(searchParams.get(DRILL_FAMILY_PARAM));
    if (familyParam && !OPENINGS.some((family) => sameName(family.name, familyParam))) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'unknown opening family');
    }
    const openingParam = filterValue(searchParams.get(DRILL_OPENING_PARAM));
    const knownOpening =
      !openingParam ||
      OPENINGS.some((family) => family.items.some((item) => sameName(item.name, openingParam)));
    if (!knownOpening) return jsonError(HTTP_STATUS.BAD_REQUEST, 'unknown opening');

    
    
    
    
    const filter = {
      family: familyParam,
      opening: openingParam,
      player: filterValue(searchParams.get(DRILL_PLAYER_PARAM)),
      result,
      fen,
      color,
    };

    const data = nextDrills(userId, kind, mode, filter);
    if (!data) return jsonError(HTTP_STATUS.NOT_FOUND, 'Pool empty');
    return HttpResponse.json(data);
  }),

  http.post('/api/v1/drills/:kind/storm/submit', async ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();

    const kind = kindFromPath(String(params.kind));
    if (!kind || !STORM_DRILL_KINDS.includes(kind)) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Invalid kind for storm');
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (
      typeof body.correct !== 'number' ||
      typeof body.errors !== 'number' ||
      typeof body.timeSpentSeconds !== 'number'
    ) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'correct/errors/timeSpentSeconds required');
    }

    try {
      const attempt = submitDrillStorm(userId, kind, {
        correct: body.correct,
        errors: body.errors,
        timeSpentSeconds: body.timeSpentSeconds,
        runId: typeof body.runId === 'string' ? body.runId : null,
        date: typeof body.date === 'string' ? body.date : undefined,
      });
      return HttpResponse.json(attempt);
    } catch (error) {
      if (error instanceof ApiError) return jsonError(error.status, error.message);
      throw error;
    }
  }),

  http.get('/api/v1/drills/:kind/storm/leaderboard', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();

    const kind = kindFromPath(String(params.kind));
    if (!kind || !STORM_DRILL_KINDS.includes(kind)) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Invalid kind for storm');
    }
    return HttpResponse.json(drillStormLeaderboard(userId, kind));
  }),

  http.post('/api/v1/drills/:id/attempts', async ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (!isAttemptBody(body)) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'correct, score or guess counts required');
    }

    const response = recordDrillAttempt(userId, String(params.id), body as DrillAttemptBody);
    if (!response) return jsonError(HTTP_STATUS.NOT_FOUND, 'Unknown drill');
    return HttpResponse.json(response);
  }),
];
