import { useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { useSidebar } from '@/components/ui/sidebar';


export function useCloseMenuOnNavigate(): void {
  const [location] = useLocation();
  const { closeDrawer } = useSidebar();
  const previous = useRef(location);

  useEffect(() => {
    if (previous.current === location) return;
    previous.current = location;
    closeDrawer();
  }, [closeDrawer, location]);
}
