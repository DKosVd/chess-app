import { http, HttpResponse } from 'msw';
import { supportsReviewKind, type ReviewFilter, type ReviewKind } from '@/api/review';
import type { SessionAttempt } from '@/api/session';
import { ApiError } from '@/lib/api';
import {
  listReviews,
  reviewCounts,
  startReviewSession,
  submitReviewAttempt,
  toggleFavorite,
} from '@/mocks/state/review';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';
import { recordPlanAttempt } from '@/mocks/state/plan';


export const reviewHandlers = [
  http.get('/api/v1/review', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const url = new URL(request.url);
    const filter = (url.searchParams.get('filter') as ReviewFilter | null) ?? 'ALL';
    const page = Number(url.searchParams.get('page') ?? '1') || 1;
    const pageSize = Math.min(50, Number(url.searchParams.get('pageSize') ?? '20') || 20);
    
    const requestedKind = url.searchParams.get('kind') as ReviewKind | null;
    const kind = requestedKind && supportsReviewKind(filter) ? requestedKind : null;
    const all = listReviews(userId, filter, kind);
    const start = (page - 1) * pageSize;
    return HttpResponse.json({
      items: all.slice(start, start + pageSize),
      page,
      pageSize,
      total: all.length,
      ...reviewCounts(userId),
    });
  }),

  http.get('/api/v1/review/due', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    
    return HttpResponse.json(listReviews(userId, 'READY'));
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

  http.post('/api/v1/attempts', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as SessionAttempt;
    submitReviewAttempt(userId, body);
    
    return HttpResponse.json(recordPlanAttempt(userId, body));
  }),
];
