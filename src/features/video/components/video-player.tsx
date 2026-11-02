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
  
  const [ready, setReady] = useState(false);

  
  const handleError = useCallback(() => {
    if (!ask()) setFailed(true);
  }, [ask]);

  
  const retry = useCallback(() => {
    setFailed(false);
    setReady(false);
    ask();
  }, [ask]);

  if (failed) return <VideoPlayerFallback onRetry={retry} />;

  
  
  
  
  
  
  
  
  
  
  
  
  if (source.frame === 'iframe') {
    return (
      <div className="flex flex-col gap-2">
        <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border bg-surface-3">
          <iframe
            
            
            
            id={`video-player-${source.id ?? 'media'}`}
            className="h-full w-full"
            src={source.url}
            title={title}
            
            
            
            
            frameBorder="0"
            scrolling="no"
            
            
            
            
            
            allowFullScreen
            allow="autoplay; fullscreen; encrypted-media; accelerometer; gyroscope; picture-in-picture; clipboard-write; web-share; screen-wake-lock"
            referrerPolicy="strict-origin-when-cross-origin"
            
            
            {...{ credentialless: '' }}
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
        src={source.url}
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
