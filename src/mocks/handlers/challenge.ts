import { http, HttpResponse } from 'msw';
import { ApiError } from '@/lib/api';
import {
  challengeLeaderboard,
  submitChallengeAttempt,
  todayChallengeSet,
} from '@/mocks/state/challenge';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';


export const challengeHandlers = [
  http.get('/api/v1/challenge/today', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const url = new URL(request.url);
    const groupId = url.searchParams.get('groupId') ?? '';
    try {
      return HttpResponse.json(todayChallengeSet(groupId));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.get('/api/v1/challenge/leaderboard', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const url = new URL(request.url);
    const groupId = url.searchParams.get('groupId') ?? '';
    return HttpResponse.json(challengeLeaderboard(userId, groupId));
  }),

  http.post('/api/v1/challenge/submit', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as {
      setId?: string;
      correct?: number;
      errors?: number;
      timeSpentSeconds?: number;
    };
    try {
      const attempt = submitChallengeAttempt(userId, {
        setId: String(body.setId ?? ''),
        correct: Number(body.correct ?? 0),
        errors: Number(body.errors ?? 0),
        timeSpentSeconds: Number(body.timeSpentSeconds ?? 0),
      });
      return HttpResponse.json(attempt);
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),
];
