import { useCallback, useEffect, useRef } from 'react';
import type { VideoSource } from '@/features/video/utils/video-source';




export const MAX_MEDIA_REFRESH_ATTEMPTS = 2;


interface AskedState {
  
  key: string;
  
  url: string;
  
  count: number;
}


function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

export function useMediaRefresh(source: VideoSource | null, refresh?: () => void) {
  
  
  const refreshRef = useLatest(refresh);
  const askedRef = useRef<AskedState>({ key: '', url: '', count: 0 });

  
  
  const key = source?.id ?? '';
  const url = source?.url ?? null;

  const ask = useCallback(() => {
    const run = refreshRef.current;
    
    if (!run || url === null) return false;

    const asked = askedRef.current;
    const sameMedia = asked.key === key;
    
    if (sameMedia && asked.url === url) return false;
    
    if (sameMedia && asked.count >= MAX_MEDIA_REFRESH_ATTEMPTS) return false;

    askedRef.current = { key, url, count: sameMedia ? asked.count + 1 : 1 };
    run();
    return true;
  }, [key, url, refreshRef]);

  const expiresAt = source?.expiresAtEpochSeconds ?? null;

  useEffect(() => {
    
    if (!refreshRef.current || expiresAt === null) return;

    const leftMs = expiresAt * 1000 - Date.now();
    
    if (leftMs <= 0) {
      ask();
      return;
    }

    const timer = window.setTimeout(ask, leftMs);
    return () => window.clearTimeout(timer);
  }, [ask, expiresAt, refreshRef]);

  return ask;
}
