import { create } from 'zustand';
import { SIDEBAR_STORAGE_KEY } from '@/features/shell/constants';
import { readStoredOpen, storedOpenValue } from '@/features/shell/utils/sidebar-mode';

type SidebarState = {
  
  open: boolean;
  
  surfaceOpen: boolean | null;
  
  setOpen: (open: boolean) => void;
  
  setSurfaceOpen: (open: boolean | null) => void;
  toggle: () => void;
};


function initialOpen(): boolean {
  if (typeof localStorage === 'undefined') return readStoredOpen(null);
  try {
    return readStoredOpen(localStorage.getItem(SIDEBAR_STORAGE_KEY));
  } catch {
    
    return readStoredOpen(null);
  }
}

export const useSidebarStore = create<SidebarState>((set, get) => ({
  open: initialOpen(),
  surfaceOpen: null,

  setOpen: (open) => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, storedOpenValue(open));
    } catch {
      
    }
    set({ open });
  },

  setSurfaceOpen: (surfaceOpen) => set({ surfaceOpen }),

  toggle: () => get().setOpen(!get().open),
}));
