import { useCallback, useEffect, useRef } from 'react';
import type { VideoSource } from '@/features/video/video-source';


export function useMediaRefresh(source: VideoSource, refresh?: () => void) {
  const askedRef = useRef<string | null>(null);

  const ask = useCallback(() => {
    if (!refresh) return false;
    if (askedRef.current === source.url) return false;
    askedRef.current = source.url;
    refresh();
    return true;
  }, [refresh, source.url]);

  useEffect(() => {
    
    if (!refresh || source.expiresAtEpochSeconds === null) return;

    const leftMs = source.expiresAtEpochSeconds * 1000 - Date.now();
    
    if (leftMs <= 0) {
      ask();
      return;
    }

    const timer = window.setTimeout(ask, leftMs);
    return () => window.clearTimeout(timer);
  }, [ask, refresh, source.expiresAtEpochSeconds]);

  return ask;
}
