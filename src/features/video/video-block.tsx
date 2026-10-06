import { useState } from 'react';
import { ChevronDown, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { STR } from '@/ui/strings';
import type { VideoSource } from './video-source';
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
          className="flex h-[90dvh] w-[90vw] max-w-none items-stretch"
        >
          <DialogTitle className="shrink-0 text-[17px] font-semibold tracking-[-0.01em] text-ink">
            {title}
          </DialogTitle>
          
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <VideoPlayer source={source} title={title} onRefresh={onRefresh} />
          </div>
          <div className="flex shrink-0 justify-end">
            <DialogClose>
              <Button variant="ghost" size="sm">
                {STR.common.close}
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}


export function VideoBlock({
  source,
  title,
  onRefresh,
}: {
  source: VideoSource | null | undefined;
  title: string;
  onRefresh?: (() => void) | undefined;
}) {
  if (!source) return null;

  return (
    <details
      open
      className="group flex flex-col gap-2 rounded-md border border-border bg-surface-2 p-2"
    >
      
      <summary className="flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
        <VideoBlockHeader title={title} />
      </summary>
      <VideoBlockBody source={source} title={title} onRefresh={onRefresh} />
    </details>
  );
}
