import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { DrillKind, DrillKindStats } from '@/api/drills';
import { profileApi } from '@/api/profile';
import type { BoardSettingsDto, ProfileResponse, PuzzleMixStrategy } from '@/api/profile';




export type ProfileStatus = 'loading' | 'ready' | 'error';

interface ProfileStoreState {
  profile: ProfileResponse | null;
  status: ProfileStatus;
  
  loadProfile: () => Promise<void>;
  
  setProfile: (profile: ProfileResponse) => void;
  
  setTier: (tier: ProfileResponse['tier']) => void;
  
  patchBoardSettings: (settings: BoardSettingsDto) => void;
  
  patchPuzzleMixStrategy: (strategy: PuzzleMixStrategy) => void;
  
  patchDrillStats: (kind: DrillKind, stats: Omit<DrillKindStats, 'kind'>) => void;
  
  patchPuzzleRating: (rating: number) => void;
  
  patchPuzzleTagRating: (kind: string | null | undefined, tag: string, rating: number) => void;
  
  patchTrackedThemes: (themeIds: string[]) => void;
  
  clear: () => void;
}

export const useProfileStore = create<ProfileStoreState>()(
  devtools(
    (set) => ({
      profile: null,
      status: 'loading',

      loadProfile: async () => {
        set({ status: 'loading' });
        try {
          set({ profile: await profileApi.get(), status: 'ready' });
        } catch {
          
          set({ profile: null, status: 'error' });
        }
      },

      setProfile: (profile) => set({ profile, status: 'ready' }),

      setTier: (tier) =>
        set((state) => (state.profile ? { profile: { ...state.profile, tier } } : state)),

      patchBoardSettings: (boardSettings) =>
        set((state) => (state.profile ? { profile: { ...state.profile, boardSettings } } : state)),

      patchPuzzleMixStrategy: (puzzleMixStrategy) =>
        set((state) =>
          state.profile ? { profile: { ...state.profile, puzzleMixStrategy } } : state,
        ),

      patchDrillStats: (kind, stats) =>
        set((state) => {
          if (!state.profile) return state;
          const drills = state.profile.drills ?? [];
          const existing = drills.some((item) => item.kind === kind);
          const next = existing
            ? drills.map((item) => (item.kind === kind ? { ...item, ...stats } : item))
            : [...drills, { kind, ...stats }];
          return { profile: { ...state.profile, drills: next } };
        }),

      patchPuzzleRating: (rating) =>
        set((state) => {
          if (!state.profile) return state;
          const puzzles = state.profile.puzzles;
          return {
            profile: {
              ...state.profile,
              puzzles: { ...puzzles, rating, games: puzzles.games + 1 },
            },
          };
        }),

      patchPuzzleTagRating: (kind, tag, rating) =>
        set((state) => {
          if (!state.profile) return state;
          const puzzles = state.profile.puzzles;
          if (!puzzles.tags.some((row) => row.tag === tag && (!kind || row.kind === kind))) {
            return state;
          }
          return {
            profile: {
              ...state.profile,
              puzzles: {
                ...puzzles,
                tags: puzzles.tags.map((row) =>
                  row.tag === tag && (!kind || row.kind === kind) ? { ...row, rating } : row,
                ),
              },
            },
          };
        }),

      patchTrackedThemes: (themeIds) =>
        set((state) =>
          state.profile ? { profile: { ...state.profile, trackedThemeIds: themeIds } } : state,
        ),

      clear: () => set({ profile: null, status: 'loading' }),
    }),
    { name: 'profile-store', enabled: import.meta.env.DEV },
  ),
);
