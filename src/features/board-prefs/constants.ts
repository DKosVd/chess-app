import { DEFAULT_BOARD_PREFS, type BoardPrefs, type BoardThemeId } from '@/api/profile';
import { BOARD_DARK_SQUARE, BOARD_LIGHT_SQUARE } from '@/features/board/constants';



export type { BoardPrefs, BoardThemeId };
export { DEFAULT_BOARD_PREFS };



export const BOARD_THEMES: Record<BoardThemeId, { light: string; dark: string }> = {
  slate: { light: BOARD_LIGHT_SQUARE, dark: BOARD_DARK_SQUARE },
  emerald: { light: '#eaecd9', dark: '#6b8f4e' },
  amber: { light: '#f0d9b5', dark: '#b58863' },
};
