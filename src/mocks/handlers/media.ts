import { http, HttpResponse } from 'msw';
import { demoCover } from '@/mocks/data/videos';
import { UNAUTHORIZED } from './helpers';
import { userIdFromBearer } from './auth';


export const mediaHandlers = [
  http.get('/api/v1/media/:id', ({ request, params }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    return HttpResponse.json({ ...demoCover(), id: String(params.id) });
  }),
];
