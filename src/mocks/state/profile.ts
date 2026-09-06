import { DEFAULT_BOARD_PREFS, type BoardPrefs } from '@/api/profile';
import { billingStatus } from './billing';



const settingsByUser = new Map<string, BoardPrefs>();

const THEME_IDS = ['slate', 'emerald', 'amber'] as const;

function normalizeBoardPrefs(input: unknown): BoardPrefs {
  const src = (input ?? {}) as Partial<BoardPrefs>;
  const themeId = THEME_IDS.includes(src.themeId as (typeof THEME_IDS)[number])
    ? (src.themeId as BoardPrefs['themeId'])
    : DEFAULT_BOARD_PREFS.themeId;
  return {
    themeId,
    showNotation:
      typeof src.showNotation === 'boolean' ? src.showNotation : DEFAULT_BOARD_PREFS.showNotation,
    boardOrientation:
      src.boardOrientation === 'black' ? 'black' : DEFAULT_BOARD_PREFS.boardOrientation,
  };
}

export function boardPrefsFor(userId: string): BoardPrefs {
  return settingsByUser.get(userId) ?? DEFAULT_BOARD_PREFS;
}

export function updateBoardPrefs(userId: string, next: unknown): BoardPrefs {
  const prefs = normalizeBoardPrefs(next);
  settingsByUser.set(userId, prefs);
  return prefs;
}

export function profileOf(userId: string) {
  return {
    subscription: billingStatus(userId),
    settings: { boardPrefs: boardPrefsFor(userId) },
  };
}
