import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { boardPrefsApi, DEFAULT_BOARD_PREFS, type BoardPrefs } from '@/api/profile';
import { readBoardPrefsCache, writeBoardPrefsCache } from './board-prefs-cache';


interface BoardPrefsStoreState {
  userId: string | null;
  prefs: BoardPrefs;
  
  init: (userId: string) => void;
  
  patch: (userId: string, patch: Partial<BoardPrefs>) => void;
  
  clear: () => void;
}

export const useBoardPrefsStore = create<BoardPrefsStoreState>()(
  devtools(
    (set) => ({
      userId: null,
      prefs: DEFAULT_BOARD_PREFS,

      init: (userId) => {
        set((state) => {
          if (state.userId === userId) return state;
          const cached = readBoardPrefsCache(userId);
          return { userId, prefs: cached ?? { ...DEFAULT_BOARD_PREFS } };
        });
      },

      patch: (userId, patch) => {
        const current = useBoardPrefsStore.getState();
        if (current.userId !== userId) current.init(userId);
        const base = useBoardPrefsStore.getState().prefs;
        const next: BoardPrefs = { ...base, ...patch };
        writeBoardPrefsCache(userId, next);
        set({ userId, prefs: next });
        
        void boardPrefsApi.save(next).catch(() => {
          
        });
      },

      clear: () => set({ userId: null, prefs: DEFAULT_BOARD_PREFS }),
    }),
    { name: 'board-prefs-store', enabled: import.meta.env.DEV },
  ),
);
