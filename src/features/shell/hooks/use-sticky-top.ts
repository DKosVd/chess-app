import { useEffect, useRef, useState } from 'react';
import { STICKY_TOP_GAP, stickyTopFor } from '@/features/shell/utils/sticky-top';


export function useStickyTop<T extends HTMLElement>(gap = STICKY_TOP_GAP) {
  const ref = useRef<T>(null);
  const [top, setTop] = useState(gap);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => setTop(stickyTopFor(window.innerHeight, element.offsetHeight, gap));
    measure();

    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => measure());
    observer?.observe(element);
    window.addEventListener('resize', measure);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [gap]);

  return { ref, top };
}
