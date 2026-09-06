
export const BOARD_THEMES = {
  slate: { light: '#dde3ea', dark: '#3a4452' },
  emerald: { light: '#eaecd9', dark: '#6b8f4e' },
  amber: { light: '#f0d9b5', dark: '#b58863' },
} as const;

export type BoardThemeId = keyof typeof BOARD_THEMES;


export interface BoardPrefs {
  
  themeId: BoardThemeId;
  
  showNotation: boolean;
  
  boardOrientation: 'white' | 'black';
}

export const DEFAULT_BOARD_PREFS: BoardPrefs = {
  themeId: 'slate',
  showNotation: true,
  boardOrientation: 'white',
};


export function boardPrefsKey(userId: string): string {
  return `ctp.boardPrefs.v1.${userId}`;
}

export function isBoardThemeId(value: unknown): value is BoardThemeId {
  return value === 'slate' || value === 'emerald' || value === 'amber';
}
