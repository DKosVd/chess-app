import { http, HttpResponse } from 'msw';
import { DEMO_VIDEO_URL, demoCover } from '@/mocks/data/videos';
import { UNAUTHORIZED } from './helpers';
import { userIdFromBearer } from './auth';


export const mediaHandlers = [
  http.get('/api/v1/media/:id', ({ request, params }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    return HttpResponse.json({ ...demoCover(), id: String(params.id) });
  }),

  
  http.get('/api/v1/media/:id/file', async () => {
    const file = await fetch(DEMO_VIDEO_URL);
    return new HttpResponse(await file.arrayBuffer(), {
      headers: { 'Content-Type': file.headers.get('Content-Type') ?? 'video/mp4' },
    });
  }),
];
