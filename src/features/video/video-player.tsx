import { useState } from 'react';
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
        className="text-sm text-accent underline-offset-4 hover:underline"
        href={url}
        target="_blank"
        rel="noopener noreferrer"
      >
        {STR.video.openExternal}
      </a>
    </div>
  );
}


function VideoPlayerBody({ url, title }: { url: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) return <VideoPlayerFallback url={url} />;

  
  return (
    <div
      data-shape="video"
      className="aspect-video w-full overflow-hidden rounded-md border border-border bg-surface-3"
    >
      <video
        
        
        aria-label={title}
        className="h-full w-full"
        src={url}
        controls
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
      >
        
        {STR.video.unsupported}
      </video>
    </div>
  );
}


export function VideoPlayer({ url, title }: { url: string | null; title: string }) {
  if (!url) return null;

  return (
    <section className="flex w-full max-w-2xl flex-col gap-2">
      <VideoPlayerHeader title={title} />
      <VideoPlayerBody url={url} title={title} />
    </section>
  );
}
