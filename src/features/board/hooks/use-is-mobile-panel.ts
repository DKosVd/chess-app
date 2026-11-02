import { useEffect, useState } from 'react';


export const MOBILE_PANEL_QUERY = '(max-width: 767px)';

function readMobilePanel(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(MOBILE_PANEL_QUERY).matches;
}

export function useIsMobilePanel(): boolean {
  const [mobile, setMobile] = useState(readMobilePanel);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia(MOBILE_PANEL_QUERY);
    const onChange = () => setMobile(query.matches);
    
    onChange();
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return mobile;
}
