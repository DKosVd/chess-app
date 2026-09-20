import { http, HttpResponse } from 'msw';
import { HTTP_STATUS } from '@/constants';
import type { PuzzleAngle } from '@/api/puzzles';
import { completePuzzle, nextPuzzle, puzzleCatalog } from '@/mocks/state/puzzles';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';




const ANGLES: readonly PuzzleAngle[] = ['mix', 'endgame'];

function parseAngle(value: string | null): PuzzleAngle | null {
  const known = (ANGLES as readonly string[]).includes(value ?? '');
  return known ? (value as PuzzleAngle) : null;
}

export const puzzleHandlers = [
  http.get('/api/v1/puzzles/catalog', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();

    return HttpResponse.json(puzzleCatalog(new URL(request.url).searchParams.get('q') ?? ''));
  }),

  http.get('/api/v1/puzzles/next', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();

    const params = new URL(request.url).searchParams;
    const angle = parseAngle(params.get('angle'));
    if (!angle) return jsonError(HTTP_STATUS.BAD_REQUEST, 'Unknown angle');

    
    const theme = params.get('theme') ?? undefined;
    const opening = params.get('opening') ?? undefined;
    const data = nextPuzzle(userId, angle, { theme, opening });
    if (!data) return jsonError(HTTP_STATUS.NOT_FOUND, 'No puzzles for this pool');
    return HttpResponse.json(data);
  }),

  http.post('/api/v1/puzzles/:puzzleId/complete', async ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (typeof body.win !== 'boolean') {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'win is required');
    }

    const data = completePuzzle(userId, String(params.puzzleId), body.win);
    if (!data) return jsonError(HTTP_STATUS.NOT_FOUND, 'Unknown puzzle');
    return HttpResponse.json(data);
  }),
];
