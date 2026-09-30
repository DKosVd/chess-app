import { http, HttpResponse } from 'msw';
import { OPENINGS_LIMIT, OPENINGS_QUERY_PARAM } from '@/api/openings';
import { OPENINGS } from '@/mocks/data/openings';
import { UNAUTHORIZED } from './helpers';
import { userIdFromBearer } from './auth';


export const openingsHandlers = [
  http.get('/api/v1/openings', ({ request }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();

    const raw = new URL(request.url).searchParams.get(OPENINGS_QUERY_PARAM)?.trim() ?? '';
    const query = raw.toLowerCase();
    const matches = query
      ? OPENINGS.filter(
          (entry) => entry.eco.toLowerCase() === query || entry.name.toLowerCase().includes(query),
        )
      : OPENINGS;

    return HttpResponse.json(matches.slice(0, OPENINGS_LIMIT));
  }),
];
