import { http, HttpResponse } from 'msw';
import { HTTP_STATUS } from '@/constants';
import { DEMO_BOTS, botById } from '@/mocks/state/bots';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';


export const botsHandlers = [
  http.get('/api/v1/catalog/bots', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(DEMO_BOTS);
  }),

  http.get('/api/v1/catalog/bots/:id', ({ request, params }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const bot = botById(String(params.id));
    if (!bot) return jsonError(HTTP_STATUS.NOT_FOUND, 'Unknown bot');
    return HttpResponse.json(bot);
  }),
];
