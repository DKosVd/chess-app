import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader } from '@/components/ui/loader';
import { useHlsPlayback } from '@/features/video/hooks/use-hls-playback';
import { useMediaRefresh } from '@/features/video/hooks/use-media-refresh';
import type { VideoSource } from '@/features/video/utils/video-source';
import { STR } from '@/ui/strings';




function VideoPlayerFallback({ url, external }: { url: string; external: boolean }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md border border-dashed border-border-strong bg-surface-2 px-3 py-3">
      <p role="alert" className="text-sm text-ink-2">
        {external ? STR.video.hosted : STR.video.error}
      </p>
      <a
        className="text-sm text-accent-text underline-offset-4 hover:underline"
        href={url}
        target="_blank"
        rel="noopener noreferrer"
      >
        {STR.video.openExternal}
      </a>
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
  const video = useRef<HTMLVideoElement | null>(null);
  const streamFailed = useHlsPlayback(video, source);

  
  const handleError = useCallback(() => {
    if (!ask()) setFailed(true);
  }, [ask]);

  
  
  useEffect(() => {
    if (streamFailed) handleError();
  }, [streamFailed, handleError]);

  
  
  if (source.frame === 'external') {
    return <VideoPlayerFallback url={source.external ?? source.url} external />;
  }

  if (failed) return <VideoPlayerFallback url={source.external ?? source.url} external={false} />;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border bg-surface-3">
      
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader />
        </div>
      )}
      <video
        ref={video}
        
        
        aria-label={title}
        className="relative h-full w-full"
        
        
        src={source.hls ? undefined : source.url}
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
