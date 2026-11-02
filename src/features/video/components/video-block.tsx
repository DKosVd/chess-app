import { CaretDown, Play } from '@phosphor-icons/react';
import { useState } from 'react';
import { STR } from '@/ui/strings';
import type { VideoSource } from '@/features/video/utils/video-source';
import { VideoPlayer } from './video-player';




function VideoBlockHeader({ title }: { title: string }) {
  return (
    <>
      
      <CaretDown
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform group-open:rotate-180"
      />
      <VideoBlockLabel title={title} />
    </>
  );
}


function VideoBlockLabel({ title }: { title: string }) {
  return <span className="text-[13px] font-medium text-ink-2">{title}</span>;
}


function VideoBlockPreview({ onPlay }: { onPlay: () => void }) {
  return (
    <button
      type="button"
      onClick={onPlay}
      className="flex aspect-video w-full items-center justify-center rounded-md border border-border bg-surface-3 transition-colors hover:border-border-strong"
    >
      <span className="flex flex-col items-center gap-2 text-ink-2">
        <Play aria-hidden="true" className="size-7" />
        <span className="text-[13px]">{STR.video.watch}</span>
      </span>
    </button>
  );
}


function VideoBlockBody({
  source,
  title,
  onRefresh,
}: {
  source: VideoSource;
  title: string;
  onRefresh?: (() => void) | undefined;
}) {
  const [playing, setPlaying] = useState(false);

  if (playing) return <VideoPlayer source={source} title={title} onRefresh={onRefresh} />;

  return <VideoBlockPreview onPlay={() => setPlaying(true)} />;
}


export function VideoBlock({
  source,
  title,
  defaultOpen = true,
  alwaysPlaying = false,
  onRefresh,
}: {
  source: VideoSource | null | undefined;
  title: string;
  
  defaultOpen?: boolean;
  
  alwaysPlaying?: boolean;
  onRefresh?: (() => void) | undefined;
}) {
  
  if (!source) return null;

  if (alwaysPlaying) {
    return (
      <div className="flex flex-col gap-2">
        
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        <VideoPlayer source={source} title={title} onRefresh={onRefresh} />
      </div>
    );
  }

  return (
    <details
      open={defaultOpen}
      className="group flex flex-col gap-2 rounded-md border border-border bg-surface-2 p-2"
    >
      
      <summary className="flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
        <VideoBlockHeader title={title} />
      </summary>
      <VideoBlockBody source={source} title={title} onRefresh={onRefresh} />
    </details>
  );
}
