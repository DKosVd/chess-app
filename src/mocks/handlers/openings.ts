import { http, HttpResponse } from 'msw';
import { OPENINGS } from '@/mocks/data/openings';
import { UNAUTHORIZED } from './helpers';
import { userIdFromBearer } from './auth';


export const openingsHandlers = [
  http.get('/api/v1/openings', ({ request }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    return HttpResponse.json(OPENINGS);
  }),
];
