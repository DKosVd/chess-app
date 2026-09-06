import { create } from 'zustand';
import {
  DEFAULT_BOARD_PREFS,
  boardPrefsKey,
  isBoardThemeId,
  type BoardPrefs,
} from './constants';



interface BoardPrefsState {
  prefs: BoardPrefs;
  setPrefs: (prefs: BoardPrefs) => void;
}

export const useBoardPrefsStore = create<BoardPrefsState>()((set) => ({
  prefs: DEFAULT_BOARD_PREFS,
  setPrefs: (prefs) => set({ prefs }),
}));

export function readBoardPrefsLocal(userId: string): BoardPrefs | null {
  try {
    const raw = localStorage.getItem(boardPrefsKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BoardPrefs>;
    if (!isBoardThemeId(parsed.themeId)) return null;
    return {
      themeId: parsed.themeId,
      showNotation:
        typeof parsed.showNotation === 'boolean' ? parsed.showNotation : true,
      boardOrientation:
        parsed.boardOrientation === 'black' ? 'black' : 'white',
    };
  } catch {
    return null;
  }
}

export function writeBoardPrefsLocal(userId: string, prefs: BoardPrefs): void {
  try {
    localStorage.setItem(boardPrefsKey(userId), JSON.stringify(prefs));
  } catch {
    
  }
}
