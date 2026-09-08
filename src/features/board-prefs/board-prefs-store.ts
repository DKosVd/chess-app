import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { DEFAULT_BOARD_PREFS, boardPrefsToDto, profileApi, type BoardPrefs } from '@/api/profile';
import { useProfileStore } from '@/features/profile/profile-store';
import { readBoardPrefsCache, writeBoardPrefsCache } from './board-prefs-cache';


interface BoardPrefsStoreState {
  userId: string | null;
  prefs: BoardPrefs;
  
  init: (userId: string) => void;
  
  applyServer: (userId: string, prefs: BoardPrefs) => void;
  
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

      
      
      
      applyServer: (userId, prefs) => {
        set((state) => {
          if (state.userId !== userId && state.userId !== null) return state;
          writeBoardPrefsCache(userId, prefs);
          return { userId, prefs };
        });
      },

      patch: (userId, patch) => {
        const current = useBoardPrefsStore.getState();
        if (current.userId !== userId) current.init(userId);
        const base = useBoardPrefsStore.getState().prefs;
        const next: BoardPrefs = { ...base, ...patch };
        const dto = boardPrefsToDto(next);
        writeBoardPrefsCache(userId, next);
        set({ userId, prefs: next });
        
        void profileApi
          .updateBoardSettings(dto)
          .then(() => useProfileStore.getState().patchBoardSettings(dto))
          .catch(() => {
            
          });
      },

      clear: () => set({ userId: null, prefs: DEFAULT_BOARD_PREFS }),
    }),
    { name: 'board-prefs-store', enabled: import.meta.env.DEV },
  ),
);
