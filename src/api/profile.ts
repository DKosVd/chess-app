import { request } from '@/lib/api';
import type { DrillKindStats } from '@/api/drills';




export type CellPaletteId =
  | 'slate'
  | 'brown'
  | 'wood'
  | 'wood4'
  | 'green'
  | 'blue'
  | 'grey'
  | 'marble'
  | 'contrast'
  | 'night';


export type AccentId = 'blue' | 'green' | 'amber' | 'violet' | 'rose';


export type ShadowId = 'none' | 'soft' | 'strong';


export type PieceSetId = 'default' | 'sketch';


export interface BoardAppearance {
  
  themeId: CellPaletteId;
  
  active: AccentId;
  
  dots: AccentId;
  shadow: ShadowId;
  
  size: number;
}


const DEFAULT_APPEARANCE: BoardAppearance = Object.freeze({
  themeId: 'slate',
  active: 'blue',
  dots: 'green',
  shadow: 'none',
  size: 100,
});


export const BOARD_PRESETS: readonly BoardAppearance[] = Object.freeze(
  (
    [
      {
        themeId: 'brown',
        active: 'green',
        dots: 'green',
        shadow: 'soft',
        size: 100,
      },
      {
        themeId: 'wood',
        active: 'green',
        dots: 'green',
        shadow: 'soft',
        size: 100,
      },
      {
        themeId: 'wood4',
        active: 'green',
        dots: 'green',
        shadow: 'soft',
        size: 100,
      },
      {
        themeId: 'green',
        active: 'amber',
        dots: 'green',
        shadow: 'soft',
        size: 100,
      },
      {
        themeId: 'blue',
        active: 'green',
        dots: 'green',
        shadow: 'soft',
        size: 100,
      },
      DEFAULT_APPEARANCE,
      {
        themeId: 'marble',
        active: 'green',
        dots: 'green',
        shadow: 'soft',
        size: 100,
      },
      {
        themeId: 'grey',
        active: 'green',
        dots: 'green',
        shadow: 'soft',
        size: 100,
      },
      {
        themeId: 'contrast',
        active: 'amber',
        dots: 'blue',
        shadow: 'strong',
        
        size: 112,
      },
      {
        themeId: 'night',
        active: 'blue',
        dots: 'violet',
        shadow: 'soft',
        size: 100,
      },
    ] satisfies BoardAppearance[]
  ).map((preset) => Object.freeze(preset)),
);


export const DEFAULT_BOARD_APPEARANCE: BoardAppearance = DEFAULT_APPEARANCE;


export function presetOfAppearance(themeId: CellPaletteId): BoardAppearance {
  return BOARD_PRESETS.find((preset) => preset.themeId === themeId) ?? DEFAULT_BOARD_APPEARANCE;
}


export interface BoardPrefs {
  
  themeId: CellPaletteId;
  
  appearance: BoardAppearance;
  
  pieceSet: PieceSetId;
  showNotation: boolean;
  
  boardOrientation: 'white' | 'black';
}

export const DEFAULT_BOARD_PREFS: BoardPrefs = {
  themeId: DEFAULT_BOARD_APPEARANCE.themeId,
  appearance: DEFAULT_BOARD_APPEARANCE,
  pieceSet: 'default',
  showNotation: true,
  boardOrientation: 'white',
};


export interface BoardSettingsDto {
  
  boardTheme: number;
  
  pieceSet: number;
  
  pieceSetId?: string | null;
  
  boardThemeId?: string | null;
  
  flipBoard: boolean;
  
  showCoordinates: boolean;
}


export type BoardAppearancePatch = Omit<BoardAppearance, 'themeId'>;


const PALETTE_NUMBER: Record<CellPaletteId, number> = {
  slate: 1,
  brown: 2,
  green: 3,
  contrast: 4,
  night: 5,
  wood: 6,
  wood4: 7,
  blue: 8,
  grey: 9,
  marble: 10,
};


export const BOARD_THEME_NUMBER: Readonly<Record<CellPaletteId, number>> =
  Object.freeze(PALETTE_NUMBER);


const PIECE_SET_NUMBER: Record<PieceSetId, number> = {
  default: 1,
  sketch: 7,
};


export const BOARD_PIECE_SET_NUMBER: Readonly<Record<PieceSetId, number>> =
  Object.freeze(PIECE_SET_NUMBER);


function pieceSetOfNumber(raw: unknown, fallback: PieceSetId): PieceSetId {
  if (typeof raw !== 'number') return fallback;
  const found = (Object.keys(PIECE_SET_NUMBER) as PieceSetId[]).find(
    (key) => PIECE_SET_NUMBER[key] === raw,
  );
  return found ?? fallback;
}


function paletteOfNumber(raw: unknown, fallback: CellPaletteId): CellPaletteId {
  if (typeof raw !== 'number') return fallback;
  const found = (Object.keys(PALETTE_NUMBER) as CellPaletteId[]).find(
    (key) => PALETTE_NUMBER[key] === raw,
  );
  return found ?? fallback;
}


export function boardPrefsToDto(prefs: BoardPrefs): BoardSettingsDto {
  return {
    boardTheme: PALETTE_NUMBER[prefs.appearance.themeId],
    pieceSet: PIECE_SET_NUMBER[prefs.pieceSet],
    flipBoard: prefs.boardOrientation === 'black',
    showCoordinates: prefs.showNotation,
  };
}


export function boardSettingsToPrefs(
  dto: BoardSettingsDto,
  patch?: Partial<BoardAppearancePatch> | null,
): BoardPrefs {
  const preset = presetOfAppearance(
    paletteOfNumber(dto.boardTheme, DEFAULT_BOARD_APPEARANCE.themeId),
  );
  
  
  const appearance: BoardAppearance = {
    themeId: preset.themeId,
    active: patch?.active ?? preset.active,
    dots: patch?.dots ?? preset.dots,
    shadow: patch?.shadow ?? preset.shadow,
    size: patch?.size ?? preset.size,
  };
  return {
    themeId: appearance.themeId,
    appearance,
    
    pieceSet: pieceSetOfNumber(dto.pieceSet, DEFAULT_BOARD_PREFS.pieceSet),
    showNotation: dto.showCoordinates,
    boardOrientation: dto.flipBoard ? 'black' : 'white',
  };
}


export const DEFAULT_BOARD_SETTINGS: BoardSettingsDto = boardPrefsToDto(DEFAULT_BOARD_PREFS);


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


export type PuzzleMixStrategy = 'WEAKEST' | 'ROUND_ROBIN';


export interface InventorySource {
  eventId: string | null;
  eventTitle: string | null;
  rewardId: string | null;
}


export interface InventoryItem {
  id: string;
  title: string;
  imageUrl: string;
  source?: InventorySource;
  grantedAt?: string | null;
  equipped: boolean;
}


export interface InventoryResponse {
  pieceSets: InventoryItem[];
  boardThemes: InventoryItem[];
  badges: InventoryItem[];
  titles: InventoryItem[];
}


export interface ProfileResponse {
  tier: 'FREE' | 'LITE' | 'PRO';
  
  gender?: string | null;
  birthDate?: string | null;
  age?: number | null;
  lastName?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  fullName?: string | null;
  personalDataConsent?: boolean | null;
  advertisingConsent?: boolean | null;
  
  promotionConsent?: boolean | null;
  
  ratedPositionsCount: number;
  ratingGroupId: string | null;
  groupCode: string | null;
  boardSettings: BoardSettingsDto;
  
  puzzleMixStrategy?: PuzzleMixStrategy;
  
  inventory: InventoryResponse;
  categories: CategoryRating[];
  themes: ThemeRating[];
  trackedThemeIds: string[];
  
  drills: DrillKindStats[];
  
  puzzles: PuzzleRatings;
}


export interface UpdateProfileRequest {
  boardSettings?: BoardSettingsDto;
  puzzleMixStrategy?: PuzzleMixStrategy;
  gender?: string;
  birthDate?: string | null;
  lastName?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  personalDataConsent?: boolean | null;
  advertisingConsent?: boolean | null;
  promotionConsent?: boolean | null;
  
  consentRevision?: string;
}

export const profileApi = {
  
  async get(): Promise<ProfileResponse> {
    return request<ProfileResponse>('/profile');
  },

  
  async updateProfile(patch: UpdateProfileRequest): Promise<ProfileResponse> {
    return request<ProfileResponse>('/profile', {
      method: 'PUT',
      body: patch,
    });
  },

  
  async updateTrackedThemes(themeIds: string[]): Promise<ProfileResponse> {
    return request<ProfileResponse>('/profile/tracked-themes', {
      method: 'PUT',
      body: { themeIds },
    });
  },
};
