import { request } from '@/lib/api';
import type { DrillKindRating } from '@/api/drills';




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


export interface BoardSettingsDto {
  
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

const THEME_ID_BY_NUMBER: Record<number, BoardThemeId> = {
  1: 'slate',
  2: 'emerald',
  3: 'amber',
};


export function boardPrefsToDto(prefs: BoardPrefs): BoardSettingsDto {
  return {
    boardTheme: BOARD_THEME_NUMBER[prefs.themeId],
    pieceSet: 1,
    flipBoard: prefs.boardOrientation === 'black',
    showCoordinates: prefs.showNotation,
  };
}


export function boardSettingsToPrefs(dto: BoardSettingsDto): BoardPrefs {
  return {
    themeId: THEME_ID_BY_NUMBER[dto.boardTheme] ?? 'slate',
    showNotation: dto.showCoordinates,
    boardOrientation: dto.flipBoard ? 'black' : 'white',
  };
}


export interface CategoryRating {
  category: string;
  rating: number;
  deviation: number;
  volatility: number;
  games: number;
}


export interface ThemeRating {
  themeId: string;
  code?: string;
  name?: string;
  rating: number;
  deviation: number;
  volatility: number;
  games: number;
}


export interface PuzzleTagRating {
  kind: string;
  tag: string;
  rating: number;
  deviation: number;
  volatility: number;
  games: number;
}


export interface PuzzleRatings {
  rating: number;
  ratingDeviation: number;
  games: number;
  tags: PuzzleTagRating[];
}


export interface ProfileResponse {
  tier: 'FREE' | 'LITE' | 'PRO';
  trainingRating: number;
  ratingDeviation: number;
  ratingVolatility: number;
  ratedPositionsCount: number;
  ratingGroupId: string | null;
  groupCode: string | null;
  boardSettings: BoardSettingsDto;
  categories: CategoryRating[];
  themes: ThemeRating[];
  trackedThemeIds: string[];
  
  drills: DrillKindRating[];
  
  puzzles: PuzzleRatings;
}

export const profileApi = {
  
  async get(): Promise<ProfileResponse> {
    return request<ProfileResponse>('/profile');
  },

  
  async updateBoardSettings(settings: BoardSettingsDto): Promise<void> {
    await request<void>('/profile/board-settings', {
      method: 'PUT',
      body: settings,
    });
  },

  
  async updateTrackedThemes(themeIds: string[]): Promise<ProfileResponse> {
    return request<ProfileResponse>('/profile/tracked-themes', {
      method: 'PUT',
      body: { themeIds },
    });
  },
};
