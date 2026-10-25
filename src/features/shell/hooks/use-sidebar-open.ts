import { useCallback } from 'react';
import { useSidebarStore } from './sidebar-store';


export function useSidebarOpen(): {
  
  open: boolean;
  
  setOpen: (open: boolean) => void;
} {
  const open = useSidebarStore((state) => state.open);
  const setOpen = useSidebarStore((state) => state.setOpen);

  return { open, setOpen: useCallback((next: boolean) => setOpen(next), [setOpen]) };
}
