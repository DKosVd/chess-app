import { useEffect } from 'react';
import { useThemeStore } from '@/features/theme/theme-store';
import {
  NEGATIVE_MEDIA_QUERY,
  resolveTheme,
  THEME_ATTR,
  type ThemeChoice,
} from '@/features/theme/theme-mode';


function prefersNegative(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(NEGATIVE_MEDIA_QUERY).matches;
}

type Theme = {
  choice: ThemeChoice;
  setChoice: (choice: ThemeChoice) => void;
};


export function useTheme(): Theme {
  const choice = useThemeStore((state) => state.choice);
  const setChoice = useThemeStore((state) => state.setChoice);

  useEffect(() => {
    const apply = () => {
      document.documentElement.setAttribute(THEME_ATTR, resolveTheme(choice, prefersNegative()));
    };
    apply();

    
    if (choice !== 'system') return;
    
    
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(NEGATIVE_MEDIA_QUERY);
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [choice]);

  return { choice, setChoice };
}
