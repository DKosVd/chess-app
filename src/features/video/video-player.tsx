import { Suspense, lazy, useState } from 'react';
import { STR } from '@/ui/strings';


const ReactPlayer = lazy(() => import('react-player'));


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


function VideoPlayerBody({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) return <VideoPlayerFallback url={url} />;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border bg-surface-3">
      
      <Suspense
        fallback={
          <p className="absolute inset-0 grid place-items-center text-[13px] text-ink-3">
            {STR.video.loading}
          </p>
        }
      >
        <ReactPlayer
          src={url}
          controls
          playsInline
          preload="metadata"
          width="100%"
          height="100%"
          onError={() => setFailed(true)}
        />
      </Suspense>
    </div>
  );
}


export function VideoPlayer({ url, title }: { url: string | null; title: string }) {
  if (!url) return null;

  return (
    <section className="flex w-full max-w-2xl flex-col gap-2">
      <VideoPlayerHeader title={title} />
      <VideoPlayerBody url={url} />
    </section>
  );
}
