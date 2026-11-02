import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { useMediaRefresh } from '@/features/video/hooks/use-media-refresh';
import type { VideoSource } from '@/features/video/utils/video-source';
import { STR } from '@/ui/strings';




function VideoPlayerFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md border border-dashed border-border-strong bg-surface-2 px-3 py-3">
      <p role="alert" className="text-sm text-ink-2">
        {STR.video.error}
      </p>
      <Button variant="outline" size="sm" type="button" onClick={onRetry}>
        {STR.video.retry}
      </Button>
    </div>
  );
}


function VideoPlayerBody({
  source,
  title,
  ask,
}: {
  source: VideoSource;
  title: string;
  
  ask: () => boolean;
}) {
  const [failed, setFailed] = useState(false);
  
  const [url, setUrl] = useState(source.url);
  
  const [ready, setReady] = useState(false);

  
  const handleError = useCallback(() => {
    const fallback = source.fallbackUrl;
    if (fallback && url !== fallback) {
      setReady(false);
      setUrl(fallback);
      return;
    }
    if (!ask()) setFailed(true);
  }, [ask, source.fallbackUrl, url]);

  
  const retry = useCallback(() => {
    setFailed(false);
    setReady(false);
    setUrl(source.url);
    ask();
  }, [ask, source.url]);

  if (failed) return <VideoPlayerFallback onRetry={retry} />;

  
  
  
  
  
  
  
  if (source.frame === 'iframe') {
    return (
      <div className="flex flex-col gap-2">
        <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border bg-surface-3">
          <iframe
            className="h-full w-full"
            src={source.url}
            title={title}
            
            
            
            allow="autoplay; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border bg-surface-3">
      
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader />
        </div>
      )}
      <video
        
        
        aria-label={title}
        className="relative h-full w-full"
        src={url}
        controls
        playsInline
        preload="metadata"
        onLoadedMetadata={() => setReady(true)}
        onError={handleError}
        crossOrigin="anonymous"
      >
        
        {STR.video.unsupported}
      </video>
    </div>
  );
}


export function VideoPlayer({
  source,
  title,
  onRefresh,
}: {
  source: VideoSource | null;
  
  title: string;
  
  onRefresh?: () => void;
}) {
  
  
  
  const ask = useMediaRefresh(source, onRefresh);
  if (!source) return null;

  
  
  return <VideoPlayerBody key={source.url} source={source} title={title} ask={ask} />;
}
