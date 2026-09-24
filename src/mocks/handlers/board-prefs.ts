import { http } from 'msw';
import { BOARD_PIECE_SET_NUMBER, BOARD_THEME_NUMBER, type BoardSettingsDto } from '@/api/profile';
import { UNAUTHORIZED } from './helpers';
import { setBoardSettings, userIdFromBearer } from './auth';


const PALETTES: number[] = Object.values(BOARD_THEME_NUMBER);
const PIECE_SETS: number[] = Object.values(BOARD_PIECE_SET_NUMBER);

const DEFAULT_PALETTE = BOARD_THEME_NUMBER.slate;
const DEFAULT_PIECE_SET = BOARD_PIECE_SET_NUMBER.classic;


export const boardPrefsHandlers = [
  http.put('/api/v1/profile/board-settings', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as Partial<BoardSettingsDto>;
    const boardTheme = Number(body.boardTheme);
    const pieceSet = Number(body.pieceSet);
    setBoardSettings(userId, {
      boardTheme: PALETTES.includes(boardTheme) ? boardTheme : DEFAULT_PALETTE,
      pieceSet: PIECE_SETS.includes(pieceSet) ? pieceSet : DEFAULT_PIECE_SET,
      flipBoard: body.flipBoard === true,
      showCoordinates: body.showCoordinates === true,
    });
    return new Response(null, { status: 200 });
  }),
];
