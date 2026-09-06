import {
  DEFAULT_BOARD_PREFS,
  type BoardPrefs,
  type BoardThemeId,
} from '@/api/profile';



export type { BoardPrefs, BoardThemeId };
export { DEFAULT_BOARD_PREFS };


export const BOARD_THEMES: Record<BoardThemeId, { light: string; dark: string }> = {
  slate: { light: '#dde3ea', dark: '#3a4452' },
  emerald: { light: '#eaecd9', dark: '#6b8f4e' },
  amber: { light: '#f0d9b5', dark: '#b58863' },
};


export function boardPrefsKey(userId: string): string {
  return `ctp.boardPrefs.v1.${userId}`;
}

export function isBoardThemeId(value: unknown): value is BoardThemeId {
  return value === 'slate' || value === 'emerald' || value === 'amber';
}
