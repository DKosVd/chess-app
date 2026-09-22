import { http } from 'msw';
import type { BoardSettingsDto } from '@/api/profile';
import { UNAUTHORIZED } from './helpers';
import { setBoardSettings, userIdFromBearer } from './auth';


export const boardPrefsHandlers = [
  http.put('/api/v1/profile/board-settings', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as Partial<BoardSettingsDto>;
    setBoardSettings(userId, {
      boardTheme: Number(body.boardTheme ?? 1),
      pieceSet: Number(body.pieceSet ?? 1),
      flipBoard: body.flipBoard === true,
      showCoordinates: body.showCoordinates === true,
    });
    return new Response(null, { status: 200 });
  }),
];
