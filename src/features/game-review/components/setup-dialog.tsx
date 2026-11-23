import { ClipboardText, X } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { STR } from '@/ui/strings';
import { DepthChoice } from '@/features/game-review/components/depth-choice';
import { fill } from '@/lib/fill';
import type { AnalysisDepth } from '@/features/game-review/utils/depth';




const LABEL_CLASS = 'font-mono text-[13px] font-medium tracking-[0.06em] text-ink-3 uppercase';

const FIELD_ID = 'game-review-pgn';

export function GameReviewSetupDialog({
  open,
  value,
  error,
  depth,
  
  engineReady,
  onChange,
  onSelectDepth,
  onConfirm,
  onClose,
}: {
  open: boolean;
  value: string;
  error: string | null;
  depth: AnalysisDepth;
  engineReady: boolean;
  onChange: (value: string) => void;
  onSelectDepth: (depth: AnalysisDepth) => void;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      
      <DialogContent
        layer="viewport"
        overlay="attention"
        
        
        outsideClick="keep"
        className="relative w-full max-w-xl items-stretch gap-0 p-5 sm:p-6"
      >
        
        <DialogClose>
          <Button
            variant="ghost"
            size="icon"
            aria-label={STR.common.close}
            className="absolute top-2 right-2"
          >
            <X aria-hidden="true" />
          </Button>
        </DialogClose>

        <div className="flex flex-col gap-5">
          <header className="flex items-start gap-4 pr-12">
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text"
            >
              <ClipboardText className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <DialogTitle className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">
                {STR.gameReview.setup.title}
              </DialogTitle>
              <p className="text-sm text-ink-2">{STR.gameReview.setup.lead}</p>
            </div>
          </header>

          
          <form
            className="flex flex-col gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              onConfirm();
            }}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor={FIELD_ID} className={LABEL_CLASS}>
                {STR.gameReview.pgnLabel}
              </Label>
              <Textarea
                id={FIELD_ID}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                rows={5}
                placeholder={STR.gameReview.pgnPlaceholder}
                spellCheck={false}
                
                
                autoFocus
                className="font-mono text-xs"
              />
              {error ? (
                <p role="alert" className="text-xs text-miss-text">
                  {error}
                </p>
              ) : null}
            </div>

            <DepthChoice depth={depth} onSelect={onSelectDepth} />

            
            {!engineReady ? (
              <p role="status" className="text-[15px] text-hint-text">
                {STR.gameReview.runUnsupported}
              </p>
            ) : null}

            
            <div className="flex flex-wrap items-center justify-end gap-3">
              <DialogClose>
                <Button variant="ghost">{STR.gameReview.depth.cancel}</Button>
              </DialogClose>
              <Button type="submit" disabled={!engineReady}>
                {fill(STR.gameReview.depth.confirm, { depth: String(depth) })}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
