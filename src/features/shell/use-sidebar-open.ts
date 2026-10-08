import { useCallback, useEffect } from 'react';
import { useSidebarStore } from './sidebar-store';


export function useSidebarOpen(surfaceDefault: boolean | null): {
  
  open: boolean;
  
  setOpen: (open: boolean) => void;
} {
  const userOpen = useSidebarStore((state) => state.open);
  const surfaceOpen = useSidebarStore((state) => state.surfaceOpen);
  const setUserOpen = useSidebarStore((state) => state.setOpen);
  const setSurfaceOpen = useSidebarStore((state) => state.setSurfaceOpen);

  useEffect(() => {
    
    
    
    
    setSurfaceOpen(surfaceDefault);
  }, [surfaceDefault, setSurfaceOpen]);

  const setOpen = useCallback(
    (next: boolean) => {
      
      
      if (surfaceDefault !== null) {
        setSurfaceOpen(next);
        return;
      }
      setUserOpen(next);
    },
    [surfaceDefault, setSurfaceOpen, setUserOpen],
  );

  return { open: surfaceOpen ?? userOpen, setOpen };
}
