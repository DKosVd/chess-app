import { DEFAULT_BOARD_PREFS, type BoardPrefs, type BoardThemeId } from '@/api/profile';
import { BOARD_DARK_SQUARE, BOARD_LIGHT_SQUARE } from '@/features/board/constants';



export type { BoardPrefs, BoardThemeId };
export { DEFAULT_BOARD_PREFS };



export const BOARD_THEMES: Record<BoardThemeId, { light: string; dark: string }> = {
  
  slate: { light: BOARD_LIGHT_SQUARE, dark: BOARD_DARK_SQUARE },
  
  emerald: { light: '#ebecd0', dark: '#739552' },
  
  amber: { light: '#eef1f5', dark: '#2f3a46' },
};
