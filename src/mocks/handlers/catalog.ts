import { http, HttpResponse } from 'msw';
import { ApiError } from '@/lib/api';
import {
  coursePageOr404,
  ideaOfDateOr404,
  listCourseCards,
  listIdeas,
  listMasterGameCards,
  masterGameOr404,
} from '@/mocks/state/catalog';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';


export const catalogHandlers = [
  http.get('/api/v1/catalog/courses', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(listCourseCards());
  }),

  http.get('/api/v1/catalog/courses/:id', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(coursePageOr404(String(params.id)));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.get('/api/v1/catalog/ideas/today', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const url = new URL(request.url);
    const date = url.searchParams.get('date') ?? '';
    try {
      return HttpResponse.json(ideaOfDateOr404(date));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.get('/api/v1/catalog/ideas', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(listIdeas());
  }),

  http.get('/api/v1/catalog/master-games', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(listMasterGameCards());
  }),

  http.get('/api/v1/catalog/master-games/:id', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(masterGameOr404(String(params.id)));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),
];
