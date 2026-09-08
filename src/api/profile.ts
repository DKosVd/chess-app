import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';




export type BoardThemeId = 'slate' | 'emerald' | 'amber';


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


export interface BoardPrefsDto {
  
  boardTheme: number;
  
  pieceSet: number;
  
  flipBoard: boolean;
  
  showCoordinates: boolean;
}


export const BOARD_THEME_NUMBER: Record<BoardThemeId, number> = {
  slate: 1,
  emerald: 2,
  amber: 3,
};


export function boardPrefsToDto(prefs: BoardPrefs): BoardPrefsDto {
  return {
    boardTheme: BOARD_THEME_NUMBER[prefs.themeId],
    pieceSet: 1,
    flipBoard: prefs.boardOrientation === 'black',
    showCoordinates: prefs.showNotation,
  };
}

export const boardPrefsApi = {
  
  async save(prefs: BoardPrefs): Promise<void> {
    await request<void>('/me/board-prefs', {
      method: 'PUT',
      body: boardPrefsToDto(prefs),
      token: getAccessToken(),
    });
  },
};
