import { http, HttpResponse } from 'msw';
import { ApiError } from '@/lib/api';
import { coursePageOr404, listCourseCards } from '@/mocks/state/catalog';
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
];
