import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';
import type { SubscriptionInfo } from '@/api/billing';




export type BoardThemeId = 'slate' | 'emerald' | 'amber';


export interface BoardPrefs {
  themeId: BoardThemeId;
  showNotation: boolean;
  boardOrientation: 'white' | 'black';
}

export const DEFAULT_BOARD_PREFS: BoardPrefs = {
  themeId: 'slate',
  showNotation: true,
  boardOrientation: 'white',
};


export interface ProfileSettings {
  boardPrefs: BoardPrefs;
}


export interface Profile {
  subscription: SubscriptionInfo | null;
  settings: ProfileSettings;
}

export const profileApi = {
  
  async get(): Promise<Profile> {
    return request<Profile>('/profile', { token: getAccessToken() });
  },

  
  async updateSettings(patch: Partial<ProfileSettings>): Promise<Profile> {
    return request<Profile>('/profile/settings', {
      method: 'PUT',
      body: patch,
      token: getAccessToken(),
    });
  },
};
