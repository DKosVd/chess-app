import { http, HttpResponse } from 'msw';
import type { EventResultRequest } from '@/api/events';
import { ApiError } from '@/lib/api';
import {
  eventDetailOr404,
  eventHistory,
  eventSolution,
  listEvents,
  startEventLevel,
  submitEventResult,
} from '@/mocks/state/events';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';


export const eventHandlers = [
  http.get('/api/v1/events', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(listEvents(userId));
  }),

  http.get('/api/v1/events/:eventId', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(eventDetailOr404(userId, String(params.eventId)));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.post('/api/v1/events/:eventId/levels/:levelId/start', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(
        startEventLevel(userId, String(params.eventId), String(params.levelId)),
      );
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.post('/api/v1/events/:eventId/attempts/:attemptId/result', async ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as EventResultRequest;
    try {
      
      return HttpResponse.json(submitEventResult(String(params.attemptId), body));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.post('/api/v1/events/:eventId/attempts/:attemptId/solution', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(
        eventSolution(userId, String(params.eventId), String(params.attemptId)),
      );
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.get('/api/v1/events/:eventId/history', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(eventHistory(userId, String(params.eventId)));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),
];
