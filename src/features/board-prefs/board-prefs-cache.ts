import { type BoardPrefs } from '@/api/profile';
import { DEFAULT_BOARD_PREFS, boardPrefsKey, isBoardThemeId } from './constants';


export function readBoardPrefsCache(userId: string): BoardPrefs | null {
  try {
    const raw = localStorage.getItem(boardPrefsKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BoardPrefs>;
    if (!isBoardThemeId(parsed.themeId)) return null;
    return {
      themeId: parsed.themeId,
      showNotation: typeof parsed.showNotation === 'boolean' ? parsed.showNotation : true,
      boardOrientation: parsed.boardOrientation === 'black' ? 'black' : 'white',
    };
  } catch {
    return null;
  }
}

export function writeBoardPrefsCache(userId: string, prefs: BoardPrefs): void {
  try {
    localStorage.setItem(boardPrefsKey(userId), JSON.stringify(prefs));
  } catch {
    
  }
}


export function hasCustomBoardPrefsCache(userId: string): boolean {
  const cached = readBoardPrefsCache(userId);
  if (!cached) return false;
  return (
    cached.themeId !== DEFAULT_BOARD_PREFS.themeId ||
    cached.showNotation !== DEFAULT_BOARD_PREFS.showNotation ||
    cached.boardOrientation !== DEFAULT_BOARD_PREFS.boardOrientation
  );
}
