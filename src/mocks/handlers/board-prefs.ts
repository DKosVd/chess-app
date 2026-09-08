import { http, HttpResponse } from 'msw';
import { UNAUTHORIZED } from './helpers';
import { userIdFromBearer } from './auth';


export const boardPrefsHandlers = [
  http.put('/api/v1/me/board-prefs', async ({ request }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    
    await request.json().catch(() => ({}));
    return new HttpResponse(null, { status: 200 });
  }),
];
