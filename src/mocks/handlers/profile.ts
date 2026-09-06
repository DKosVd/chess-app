import { http, HttpResponse } from 'msw';
import { boardPrefsFor, profileOf, updateBoardPrefs } from '@/mocks/state/profile';
import { UNAUTHORIZED } from './helpers';
import { userIdFromBearer } from './auth';


export const profileHandlers = [
  http.get('/api/v1/profile', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(profileOf(userId));
  }),

  http.put('/api/v1/profile/settings', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as { boardPrefs?: unknown };
    updateBoardPrefs(userId, body.boardPrefs);
    return HttpResponse.json(profileOf(userId));
  }),
];


export { boardPrefsFor };
