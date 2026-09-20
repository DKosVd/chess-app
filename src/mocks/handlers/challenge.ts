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
  http.get('/api/v1/challenge', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(todayChallengeSet());
  }),

  http.get('/api/v1/challenge/leaderboard', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const date = new URL(request.url).searchParams.get('date') ?? undefined;
    return HttpResponse.json(challengeLeaderboard(userId, date));
  }),

  http.post('/api/v1/challenge/submit', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as {
      date?: string;
      correct?: number;
      errors?: number;
      timeSpentSeconds?: number;
    };
    try {
      const attempt = submitChallengeAttempt(userId, {
        date: body.date,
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
