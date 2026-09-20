import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { useSidebar } from '@/components/ui/sidebar';
import type { ChromeKind } from './chrome';
import { openByChrome } from './sidebar-mode';
import { useSidebarStore } from './sidebar-store';


export function useSidebarForRoute(chrome: ChromeKind): void {
  const applyDefault = useSidebarStore((state) => state.applyDefault);

  useLayoutEffect(() => {
    applyDefault(openByChrome(chrome));
  }, [applyDefault, chrome]);
}


export function useCloseMenuOnNavigate(): void {
  const [location] = useLocation();
  const { closeDrawer, cancelPeek } = useSidebar();
  const previous = useRef(location);

  useEffect(() => {
    if (previous.current === location) return;
    previous.current = location;
    closeDrawer();
    cancelPeek();
  }, [cancelPeek, closeDrawer, location]);
}
