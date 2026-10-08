import { useCallback, useEffect } from 'react';
import { useSidebarStore } from '@/features/shell/sidebar-store';
import { useBoardSplit } from './board-extras-store';


export function useBoardSplitLayout(canSplit: boolean): {
  
  active: boolean;
  
  toggle: () => void;
} {
  const { split, setSplit } = useBoardSplit();
  const active = canSplit && split;

  useEffect(() => {
    
    
    
    if (active) useSidebarStore.getState().setOpen(false);
  }, [active]);

  const toggle = useCallback(() => setSplit(!split), [setSplit, split]);

  return { active, toggle };
}
