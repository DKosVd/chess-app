import { http, HttpResponse } from 'msw';
import { ratingMeFor, weeklyReviewFor } from '@/mocks/state/rating';
import { UNAUTHORIZED } from './helpers';
import { userIdFromBearer } from './auth';


export const ratingHandlers = [
  http.get('/api/v1/rating/me', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(ratingMeFor(userId));
  }),

  http.get('/api/v1/progress/weekly-review', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    
    return HttpResponse.json(weeklyReviewFor(userId));
  }),
];
