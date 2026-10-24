import { http, HttpResponse } from 'msw';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import {
  analysisGameOf,
  historyLimitFor,
  listAnalysisGames,
  saveAnalysisGame,
} from '@/mocks/state/analysis-games';
import { UNAUTHORIZED, jsonError } from './helpers';
import { effectiveMockTier, seedTierOf, userIdFromBearer } from './auth';




function limitOfUser(userId: string): number {
  const seed = seedTierOf(userId);
  const tier = seed === null ? 'FREE' : effectiveMockTier(userId, seed);
  return historyLimitFor(tier !== 'FREE');
}

export const analysisGamesHandlers = [
  http.get('/api/v1/analysis/games', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const pgn = new URL(request.url).searchParams.get('pgn');
    return HttpResponse.json(listAnalysisGames(userId, pgn));
  }),

  http.get('/api/v1/analysis/games/:id', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(analysisGameOf(userId, String(params.id)));
    } catch (error) {
      if (error instanceof ApiError) return jsonError(error.status, error.message);
      throw error;
    }
  }),

  http.post('/api/v1/analysis/games', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    try {
      return HttpResponse.json(saveAnalysisGame(userId, body, limitOfUser(userId)));
    } catch (error) {
      if (error instanceof ApiError) {
        return jsonError(error.status || HTTP_STATUS.BAD_REQUEST, error.message);
      }
      throw error;
    }
  }),
];
