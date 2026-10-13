import { useState } from 'react';
import { useMediaRefresh } from '@/features/video/hooks/use-media-refresh';
import type { VideoSource } from '@/features/video/utils/video-source';
import { STR } from '@/ui/strings';




function VideoPlayerHeader({ title }: { title: string }) {
  return <p className="text-[13px] font-medium text-ink-2">{title}</p>;
}


function VideoPlayerFallback({ url }: { url: string }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md border border-dashed border-border-strong bg-surface-2 px-3 py-3">
      <p role="alert" className="text-sm text-ink-2">
        {STR.video.error}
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

  
  const handleError = () => {
    if (!ask()) setFailed(true);
  };

  if (failed) return <VideoPlayerFallback url={source.url} />;

  return (
    
    
    
    <div className="aspect-video max-h-full w-full overflow-hidden rounded-md border border-border bg-surface-3">
      {source.frame === 'iframe' ? (
        
        <iframe
          className="h-full w-full"
          src={source.url}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onError={handleError}
        />
      ) : (
        <video
          
          
          aria-label={title}
          className="h-full w-full"
          src={source.url}
          controls
          playsInline
          preload="metadata"
          onError={handleError}
          crossOrigin="anonymous"
        >
          
          {STR.video.unsupported}
        </video>
      )}
    </div>
  );
}


export function VideoPlayer({
  source,
  title,
  onRefresh,
  chrome = 'block',
}: {
  source: VideoSource | null;
  title: string;
  
  onRefresh?: () => void;
  
  chrome?: 'block' | 'bare';
}) {
  
  
  
  const ask = useMediaRefresh(source, onRefresh);
  if (!source) return null;

  
  
  const frame = <VideoPlayerBody key={source.url} source={source} title={title} ask={ask} />;

  if (chrome === 'bare') return frame;

  return (
    <section className="flex w-full max-w-2xl flex-col gap-2">
      <VideoPlayerHeader title={title} />
      {frame}
    </section>
  );
}
