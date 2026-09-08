import { http, HttpResponse } from 'msw';
import { weeklyReviewFor } from '@/mocks/state/rating';
import { UNAUTHORIZED } from './helpers';
import { userIdFromBearer } from './auth';


export const ratingHandlers = [
  http.get('/api/v1/progress/weekly-review', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    
    return HttpResponse.json(weeklyReviewFor(userId));
  }),
];
