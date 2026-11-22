import { http, HttpResponse } from 'msw';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import {
  createShare,
  createStudy,
  deleteStudy,
  getStudy,
  joinStudy,
  listMembers,
  listRemovedMembers,
  listStudies,
  removeMember,
  replaceStudyPgn,
  restoreMember,
  revokeShare,
  studyEmojis,
  studyPgn,
  updateStudy,
} from '@/mocks/state/studies';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';



function studiedError(error: unknown) {
  if (error instanceof ApiError) {
    return jsonError(error.status || HTTP_STATUS.BAD_REQUEST, error.message, error.code);
  }
  throw error;
}

async function bodyOf(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    throw new ApiError('Body must be a JSON object', HTTP_STATUS.BAD_REQUEST, 'validation_error');
  }
  return body as Record<string, unknown>;
}

function pageParam(url: string, name: string, fallback: number, max: number): number {
  const raw = new URL(url).searchParams.get(name);
  const value = raw === null ? fallback : Number(raw);
  return Number.isFinite(value) ? Math.min(max, Math.max(1, Math.trunc(value))) : fallback;
}

export const studiesHandlers = [
  http.get('/api/v1/studies', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const url = new URL(request.url);
    const scope = url.searchParams.get('scope') === 'shared' ? 'shared' : 'owned';
    const page = pageParam(request.url, 'page', 1, Number.MAX_SAFE_INTEGER);
    const perPage = pageParam(request.url, 'perPage', 20, 50);
    return HttpResponse.json(listStudies(userId, scope, page, perPage));
  }),

  http.post('/api/v1/studies', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      const body = await bodyOf(request);
      return HttpResponse.json(
        createStudy(userId, {
          title: String(body.title ?? ''),
          description: String(body.description ?? ''),
          pgn: String(body.pgn ?? ''),
          emoji: String(body.emoji ?? ''),
        }),
        { status: 201 },
      );
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.get('/api/v1/studies/:id', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(getStudy(userId, String(params.id)));
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.patch('/api/v1/studies/:id', async ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      const body = await bodyOf(request);
      return HttpResponse.json(
        updateStudy(
          userId,
          String(params.id),
          {
            ...(body.title === undefined ? {} : { title: String(body.title) }),
            ...(body.description === undefined ? {} : { description: String(body.description) }),
            ...(body.emoji === undefined ? {} : { emoji: String(body.emoji) }),
          },
          request.headers.get('if-match'),
        ),
      );
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.delete('/api/v1/studies/:id', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      deleteStudy(userId, String(params.id));
      return new HttpResponse(null, { status: 204 });
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.get('/api/v1/studies/:id/pgn', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return new HttpResponse(studyPgn(userId, String(params.id)), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.put('/api/v1/studies/:id/pgn', async ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      const body = await bodyOf(request);
      return HttpResponse.json(
        replaceStudyPgn(
          userId,
          String(params.id),
          String(body.pgn ?? ''),
          request.headers.get('if-match'),
        ),
      );
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.post('/api/v1/studies/:id/share', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(createShare(userId, String(params.id), new URL(request.url).origin));
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.delete('/api/v1/studies/:id/share', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      revokeShare(userId, String(params.id));
      return new HttpResponse(null, { status: 204 });
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.get('/api/v1/studies/:id/members', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(listMembers(userId, String(params.id)));
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.get('/api/v1/studies/:id/members/removed', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(listRemovedMembers(userId, String(params.id)));
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.post('/api/v1/studies/:id/members/:userId/restore', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      restoreMember(userId, String(params.id), String(params.userId));
      return new HttpResponse(null, { status: 204 });
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.delete('/api/v1/studies/:id/members/:userId', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      removeMember(userId, String(params.id), String(params.userId));
      return new HttpResponse(null, { status: 204 });
    } catch (error) {
      return studiedError(error);
    }
  }),

  http.post('/api/v1/shared/:token/join', ({ params, request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(joinStudy(userId, String(params.token)));
    } catch (error) {
      return studiedError(error);
    }
  }),

  
  http.get('/api/v1/meta/emojis', () => HttpResponse.json(studyEmojis())),
];
