import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { DrillKind } from '@/api/drills';
import { profileApi } from '@/api/profile';
import type { BoardSettingsDto, ProfileResponse } from '@/api/profile';




export type ProfileStatus = 'loading' | 'ready' | 'error';

interface ProfileStoreState {
  profile: ProfileResponse | null;
  status: ProfileStatus;
  
  loadProfile: () => Promise<void>;
  
  setProfile: (profile: ProfileResponse) => void;
  
  setTier: (tier: ProfileResponse['tier']) => void;
  
  patchBoardSettings: (settings: BoardSettingsDto) => void;
  
  patchDrillRating: (kind: DrillKind, rating: number) => void;
  
  patchPuzzleRating: (rating: number) => void;
  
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

      patchDrillRating: (kind, rating) =>
        set((state) => {
          if (!state.profile) return state;
          const axes = state.profile.drills ?? [];
          const existing = axes.some((axis) => axis.kind === kind);
          const drills = existing
            ? axes.map((axis) =>
                axis.kind === kind ? { ...axis, rating, games: axis.games + 1 } : axis,
              )
            : [...axes, { kind, rating, deviation: 350, volatility: 0.06, games: 1 }];
          return { profile: { ...state.profile, drills } };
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

      patchTrackedThemes: (themeIds) =>
        set((state) =>
          state.profile ? { profile: { ...state.profile, trackedThemeIds: themeIds } } : state,
        ),

      clear: () => set({ profile: null, status: 'loading' }),
    }),
    { name: 'profile-store', enabled: import.meta.env.DEV },
  ),
);
