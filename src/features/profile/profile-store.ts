import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { DrillKind } from '@/api/drills';
import type { BoardSettingsDto, ProfileResponse } from '@/api/profile';


interface ProfileStoreState {
  profile: ProfileResponse | null;
  
  setProfile: (profile: ProfileResponse | null) => void;
  
  setTier: (tier: ProfileResponse['tier']) => void;
  
  patchBoardSettings: (settings: BoardSettingsDto) => void;
  
  patchDrillRating: (kind: DrillKind, rating: number) => void;
  
  clear: () => void;
}

export const useProfileStore = create<ProfileStoreState>()(
  devtools(
    (set) => ({
      profile: null,

      setProfile: (profile) => set({ profile }),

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

      clear: () => set({ profile: null }),
    }),
    { name: 'profile-store', enabled: import.meta.env.DEV },
  ),
);
