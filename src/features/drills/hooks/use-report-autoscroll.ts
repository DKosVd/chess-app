import { useEffect, useRef } from 'react';


export function useReportAutoscroll(active: boolean) {
  const ref = useRef<HTMLDivElement | null>(null);
  const scrolled = useRef(false);

  useEffect(() => {
    if (!active) {
      scrolled.current = false;
      return;
    }
    if (scrolled.current) return;
    scrolled.current = true;
    
    ref.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [active]);

  return ref;
}
