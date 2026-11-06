import { http, HttpResponse } from 'msw';
import {
  COURSE_KINDS,
  type CourseKind,
  type CourseVariationAttemptRequest,
  type UserCourseSettings,
} from '@/api/catalog';
import { ApiError } from '@/lib/api';
import {
  courseChapterPageOr404,
  courseExplorerOr404,
  coursePageOr404,
  ideaOfDateOr404,
  listCourseCards,
  listIdeas,
  listMasterGameCards,
  masterGameOr404,
} from '@/mocks/state/catalog';
import {
  courseProgressOf,
  courseReviewPage,
  courseSettingsOf,
  recordVariationAttempt,
  resetCourseProgress,
  saveCourseSettings,
} from '@/mocks/state/course-review';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';




function pageParam(raw: string | null, fallback: number): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}


function flagParam(raw: string | null): boolean | undefined {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  return undefined;
}


function kindParam(raw: string | null): CourseKind | undefined {
  return COURSE_KINDS.find((kind) => kind === raw);
}

export const catalogHandlers = [
  http.get('/api/v1/catalog/courses', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const params = new URL(request.url).searchParams;
    return HttpResponse.json(
      listCourseCards(
        pageParam(params.get('page'), 1),
        pageParam(params.get('pageSize'), 20),
        {
          premium: flagParam(params.get('premium')),
          kind: kindParam(params.get('kind')),
          inProgress: flagParam(params.get('inProgress')),
        },
        userId,
      ),
    );
  }),

  http.get('/api/v1/catalog/courses/:id', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(coursePageOr404(String(params.id), userId));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  
  http.get('/api/v1/catalog/courses/:id/progress', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      coursePageOr404(String(params.id), userId);
      return HttpResponse.json(courseProgressOf(String(params.id), userId));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  
  http.delete('/api/v1/catalog/courses/:id/progress', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      resetCourseProgress(userId, String(params.id));
      return new HttpResponse(null, { status: 204 });
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  
  http.get('/api/v1/catalog/courses/:id/explorer', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const query = new URL(request.url).searchParams;
    const fen = query.get('fen')?.trim() || undefined;
    try {
      return HttpResponse.json(courseExplorerOr404(String(params.id), fen));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  
  http.get('/api/v1/catalog/courses/:id/review', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const query = new URL(request.url).searchParams;
    try {
      coursePageOr404(String(params.id), userId);
      return HttpResponse.json(
        courseReviewPage(
          userId,
          String(params.id),
          pageParam(query.get('page'), 1),
          pageParam(query.get('pageSize'), 20),
        ),
      );
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.get('/api/v1/catalog/courses/:id/settings', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      coursePageOr404(String(params.id), userId);
      return HttpResponse.json(courseSettingsOf(userId, String(params.id)));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.put('/api/v1/catalog/courses/:id/settings', async ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      coursePageOr404(String(params.id), userId);
      const body = (await request.json()) as UserCourseSettings;
      return HttpResponse.json(saveCourseSettings(userId, String(params.id), body));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.post(
    '/api/v1/catalog/courses/:id/variations/:variationId/attempts',
    async ({ request, params }) => {
      const userId = userIdFromBearer(request);
      if (!userId) return UNAUTHORIZED();
      try {
        const courseId = String(params.id);
        coursePageOr404(courseId, userId);
        const body = (await request.json()) as CourseVariationAttemptRequest;
        return HttpResponse.json(
          recordVariationAttempt(userId, courseId, String(params.variationId), {
            correct: Boolean(body.correct),
          }),
        );
      } catch (err) {
        if (err instanceof ApiError) return jsonError(err.status, err.message);
        throw err;
      }
    },
  ),

  http.get('/api/v1/catalog/courses/:id/chapters/:chapterId', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const query = new URL(request.url).searchParams;
    try {
      return HttpResponse.json(
        courseChapterPageOr404(
          String(params.id),
          String(params.chapterId),
          pageParam(query.get('page'), 1),
          pageParam(query.get('pageSize'), 20),
          userId,
        ),
      );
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
