import { useState } from 'react';
import { ChevronDown, Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { STR } from '@/ui/strings';
import type { VideoSource } from '@/features/video/utils/video-source';
import { VideoPlayer } from './video-player';




function VideoBlockHeader({ title }: { title: string }) {
  return (
    <>
      
      <ChevronDown
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform group-open:rotate-180"
      />
      <span className="text-[13px] font-medium text-ink-2">{title}</span>
    </>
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
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex aspect-video w-full items-center justify-center rounded-md border border-border bg-surface-3 transition-colors hover:border-border-strong"
      >
        <span className="flex flex-col items-center gap-2 text-ink-2">
          <Play aria-hidden="true" className="size-7" />
          <span className="text-[13px]">{STR.video.watch}</span>
        </span>
      </button>
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          layer="viewport"
          className="relative w-[min(90vw,calc(90dvh*16/9))] max-w-none gap-0 rounded-none border-0 bg-transparent p-0 sm:p-0"
        >
          
          <DialogTitle className="sr-only">{title}</DialogTitle>
          
          <VideoPlayer source={source} title={title} onRefresh={onRefresh} chrome="bare" />
          
          <DialogClose>
            <Button
              variant="ghost"
              size="icon"
              aria-label={STR.common.close}
              className="absolute top-2 right-2 h-8 w-8 bg-surface/85 text-ink-2 hover:bg-surface hover:text-ink"
            >
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}


export function VideoBlock({
  source,
  title,
  defaultOpen = true,
  onRefresh,
}: {
  source: VideoSource | null | undefined;
  title: string;
  
  defaultOpen?: boolean;
  onRefresh?: (() => void) | undefined;
}) {
  if (!source) return null;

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
