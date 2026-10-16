import { useEffect, useState, type RefObject } from 'react';
import type { VideoSource } from '@/features/video/utils/video-source';


export function useHlsPlayback(
  element: RefObject<HTMLVideoElement | null>,
  source: VideoSource,
): boolean {
  const [failed, setFailed] = useState(false);
  const { hls, url } = source;

  useEffect(() => {
    
    if (!hls) return;

    const video = element.current;
    if (!video) return;

    let cancelled = false;
    let instance: { destroy: () => void } | null = null;

    void import('hls.js')
      .then(({ default: Hls }) => {
        
        if (cancelled) return;
        
        
        if (!Hls.isSupported()) {
          setFailed(true);
          return;
        }

        
        
        
        
        const created = new Hls({ capLevelToPlayerSize: true });
        created.on(Hls.Events.ERROR, (_event, data) => {
          
          
          if (data.fatal) setFailed(true);
        });
        created.loadSource(url);
        created.attachMedia(video);
        instance = created;
      })
      .catch(() => {
        
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      instance?.destroy();
    };
    
  }, [element, hls, url]);

  return failed;
}
