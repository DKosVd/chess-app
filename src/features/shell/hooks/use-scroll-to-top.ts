import { useCallback, useEffect, useState } from 'react';


export const SCROLL_TO_TOP_AFTER = 600;

export function useScrollToTop(threshold = SCROLL_TO_TOP_AFTER) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const reachable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      
      
      const limit = Math.min(threshold, Math.max(160, reachable * 0.75));
      setVisible(window.scrollY > limit);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  const scrollToTop = useCallback(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  return { visible, scrollToTop };
}
