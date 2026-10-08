import { useCallback, useEffect } from 'react';
import { useSidebarStore } from './sidebar-store';
import { openByChrome } from './sidebar-mode';
import type { ChromeKind } from './chrome';


export function useSidebarOpen(chrome: ChromeKind): {
  
  open: boolean;
  
  setOpen: (open: boolean) => void;
} {
  const userOpen = useSidebarStore((state) => state.open);
  const surfaceOpen = useSidebarStore((state) => state.surfaceOpen);
  const setUserOpen = useSidebarStore((state) => state.setOpen);
  const setSurfaceOpen = useSidebarStore((state) => state.setSurfaceOpen);

  useEffect(() => {
    
    
    
    
    setSurfaceOpen(chrome === 'board' ? openByChrome(chrome) : null);
  }, [chrome, setSurfaceOpen]);

  const setOpen = useCallback(
    (next: boolean) => {
      
      if (chrome === 'board') {
        setSurfaceOpen(next);
        return;
      }
      setSurfaceOpen(null);
      setUserOpen(next);
    },
    [chrome, setSurfaceOpen, setUserOpen],
  );

  return { open: surfaceOpen ?? userOpen, setOpen };
}
