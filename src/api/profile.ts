import { request } from '@/lib/api';
import type { DrillKindRating } from '@/api/drills';




export type CellPaletteId = 'slate' | 'brown' | 'green' | 'contrast' | 'night';


export type AccentId = 'blue' | 'green' | 'amber' | 'violet' | 'rose';


export type ShadowId = 'none' | 'soft' | 'strong';


export type PieceSizeId = 's' | 'm' | 'l';


export interface BoardAppearance {
  
  themeId: CellPaletteId;
  
  active: AccentId;
  
  dots: AccentId;
  shadow: ShadowId;
  size: PieceSizeId;
}


export const BOARD_PRESETS: readonly BoardAppearance[] = [
  {
    themeId: 'brown',
    active: 'green',
    dots: 'green',
    shadow: 'soft',
    size: 'm',
  },
  {
    themeId: 'green',
    active: 'amber',
    dots: 'green',
    shadow: 'soft',
    size: 'm',
  },
  {
    themeId: 'slate',
    active: 'blue',
    dots: 'green',
    shadow: 'none',
    size: 'm',
  },
  {
    themeId: 'contrast',
    active: 'amber',
    dots: 'blue',
    shadow: 'strong',
    size: 'l',
  },
  {
    themeId: 'night',
    active: 'blue',
    dots: 'violet',
    shadow: 'soft',
    size: 'm',
  },
];


export const DEFAULT_BOARD_APPEARANCE: BoardAppearance = BOARD_PRESETS[2]!;


export function presetOfAppearance(themeId: CellPaletteId): BoardAppearance {
  return BOARD_PRESETS.find((preset) => preset.themeId === themeId) ?? DEFAULT_BOARD_APPEARANCE;
}


export interface BoardPrefs {
  
  themeId: CellPaletteId;
  
  appearance: BoardAppearance;
  showNotation: boolean;
  
  boardOrientation: 'white' | 'black';
}

export const DEFAULT_BOARD_PREFS: BoardPrefs = {
  themeId: DEFAULT_BOARD_APPEARANCE.themeId,
  appearance: DEFAULT_BOARD_APPEARANCE,
  showNotation: true,
  boardOrientation: 'white',
};


export interface BoardSettingsDto {
  
  boardTheme: number;
  
  pieceSet: number;
  
  flipBoard: boolean;
  
  showCoordinates: boolean;
  
  cellPalette?: number;
  
  activeColor?: number;
  
  dotColor?: number;
  
  pieceShadow?: number;
  
  pieceScale?: number;
}


const PALETTE_NUMBER: Record<CellPaletteId, number> = {
  slate: 1,
  brown: 2,
  green: 3,
  contrast: 4,
  night: 5,
};

const ACCENT_NUMBER: Record<AccentId, number> = {
  blue: 1,
  green: 2,
  amber: 3,
  violet: 4,
  rose: 5,
};

const SHADOW_NUMBER: Record<ShadowId, number> = { none: 0, soft: 1, strong: 2 };

const SIZE_NUMBER: Record<PieceSizeId, number> = { s: 86, m: 100, l: 112 };


export const BOARD_THEME_NUMBER: Record<CellPaletteId, number> = PALETTE_NUMBER;


function valueOfNumber<T extends string>(table: Record<T, number>, raw: unknown, fallback: T): T {
  if (typeof raw !== 'number') return fallback;
  const found = (Object.keys(table) as T[]).find((key) => table[key] === raw);
  return found ?? fallback;
}


export function boardPrefsToDto(prefs: BoardPrefs): BoardSettingsDto {
  const { appearance } = prefs;
  return {
    boardTheme: PALETTE_NUMBER[appearance.themeId],
    pieceSet: 1,
    flipBoard: prefs.boardOrientation === 'black',
    showCoordinates: prefs.showNotation,
    cellPalette: PALETTE_NUMBER[appearance.themeId],
    activeColor: ACCENT_NUMBER[appearance.active],
    dotColor: ACCENT_NUMBER[appearance.dots],
    pieceShadow: SHADOW_NUMBER[appearance.shadow],
    pieceScale: SIZE_NUMBER[appearance.size],
  };
}


export function boardSettingsToPrefs(dto: BoardSettingsDto): BoardPrefs {
  
  
  const preset = presetOfAppearance(valueOfNumber(PALETTE_NUMBER, dto.boardTheme, 'slate'));
  const appearance: BoardAppearance = {
    themeId: valueOfNumber(PALETTE_NUMBER, dto.cellPalette, preset.themeId),
    active: valueOfNumber(ACCENT_NUMBER, dto.activeColor, preset.active),
    dots: valueOfNumber(ACCENT_NUMBER, dto.dotColor, preset.dots),
    shadow: valueOfNumber(SHADOW_NUMBER, dto.pieceShadow, preset.shadow),
    size: valueOfNumber(SIZE_NUMBER, dto.pieceScale, preset.size),
  };
  return {
    themeId: appearance.themeId,
    appearance,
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
