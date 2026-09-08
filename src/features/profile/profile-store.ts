import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { BoardSettingsDto, ProfileResponse } from '@/api/profile';


interface ProfileStoreState {
  profile: ProfileResponse | null;
  
  setProfile: (profile: ProfileResponse | null) => void;
  
  setTier: (tier: ProfileResponse['tier']) => void;
  
  patchBoardSettings: (settings: BoardSettingsDto) => void;
  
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

      clear: () => set({ profile: null }),
    }),
    { name: 'profile-store', enabled: import.meta.env.DEV },
  ),
);
