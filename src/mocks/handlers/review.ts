import { http, HttpResponse } from 'msw';
import type { ReviewFilter } from '@/api/review';
import { ApiError } from '@/lib/api';
import {
  listReviews,
  startReviewSession,
  toggleFavorite,
} from '@/mocks/state/review';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';


export const reviewHandlers = [
  http.get('/api/v1/review', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const url = new URL(request.url);
    const filter = (url.searchParams.get('filter') as ReviewFilter | null) ?? 'ALL';
    return HttpResponse.json(listReviews(userId, filter));
  }),

  http.post('/api/v1/review/start', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(startReviewSession(userId));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.post('/api/v1/review/:positionId/favorite', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(toggleFavorite(userId, String(params.positionId)));
  }),
];
