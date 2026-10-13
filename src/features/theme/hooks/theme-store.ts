import { create } from 'zustand';
import { THEME_STORAGE_KEY } from '@/features/theme/constants';
import { readStoredChoice, type ThemeChoice } from '@/features/theme/utils/theme-mode';

type ThemeState = {
  
  choice: ThemeChoice;
  setChoice: (choice: ThemeChoice) => void;
};


function initialChoice(): ThemeChoice {
  if (typeof localStorage === 'undefined') return 'system';
  try {
    return readStoredChoice(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    
    return 'system';
  }
}

export const useThemeStore = create<ThemeState>((set) => ({
  choice: initialChoice(),
  setChoice: (choice) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, choice);
    } catch {
      
    }
    set({ choice });
  },
}));
