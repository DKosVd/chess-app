import { useEffect } from 'react';
import { useThemeStore } from '@/features/theme/hooks/theme-store';
import {
  DARK_MEDIA_QUERY,
  resolveTheme,
  THEME_ATTR,
  type ThemeChoice,
} from '@/features/theme/utils/theme-mode';


function prefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(DARK_MEDIA_QUERY).matches;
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
      document.documentElement.setAttribute(THEME_ATTR, resolveTheme(choice, prefersDark()));
      
      
      
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
        if (bg) meta.setAttribute('content', bg);
      }
    };
    apply();

    
    if (choice !== 'system') return;
    
    
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(DARK_MEDIA_QUERY);
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [choice]);

  return { choice, setChoice };
}
