import { http } from 'msw';
import type { BoardSettingsDto } from '@/api/profile';
import { UNAUTHORIZED } from './helpers';
import { setBoardSettings, userIdFromBearer } from './auth';


export const boardPrefsHandlers = [
  http.put('/api/v1/profile/board-settings', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as BoardSettingsDto;
    setBoardSettings(userId, body);
    return new Response(null, { status: 200 });
  }),
];
