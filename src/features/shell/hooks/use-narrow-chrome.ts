import { useEffect, useState } from 'react';
import { MOBILE_PANEL_QUERY } from '@/features/board/hooks/use-is-mobile-panel';


export const NARROW_CHROME_QUERY = MOBILE_PANEL_QUERY;

function readNarrow(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(NARROW_CHROME_QUERY).matches;
}


export function useNarrowChrome(): boolean {
  const [narrow, setNarrow] = useState(readNarrow);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia(NARROW_CHROME_QUERY);
    const onChange = () => setNarrow(query.matches);
    
    onChange();
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return narrow;
}
