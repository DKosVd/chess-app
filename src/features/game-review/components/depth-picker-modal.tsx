import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { DEPTH_VALUES, type AnalysisDepth } from '@/features/game-review/utils/depth';
import { fill } from '@/features/game-review/utils/fill';



const CARD = 'flex flex-col items-start gap-0.5 rounded-lg border p-2.5 transition-colors';
const CARD_IDLE = 'border-border bg-surface-2 hover:bg-surface-3';
const CARD_ACTIVE = 'peer-checked:border-accent-edge peer-checked:bg-accent-soft';
const CARD_FOCUS = 'peer-focus-visible:ring-2 peer-focus-visible:ring-accent-edge';

const CARD_CLASS = cn(CARD, CARD_IDLE, CARD_ACTIVE, CARD_FOCUS);

export function DepthPickerModal({
  open,
  depth,
  onSelect,
  onConfirm,
  onClose,
}: {
  open: boolean;
  depth: AnalysisDepth;
  onSelect: (depth: AnalysisDepth) => void;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      
      <DialogContent layer="viewport" className="w-full max-w-md items-stretch">
        <DialogTitle className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
          {STR.gameReview.depth.title}
        </DialogTitle>
        <fieldset className="flex flex-col gap-2">
          
          <legend className="text-[13px] text-ink-2">{STR.gameReview.depth.lead}</legend>
          <div className="grid grid-cols-2 gap-2">
            {DEPTH_VALUES.map((option, index) => (
              <label key={option} className="relative">
                <input
                  type="radio"
                  name="game-review-depth"
                  value={option}
                  checked={option === depth}
                  onChange={() => onSelect(option)}
                  className="peer sr-only"
                />
                <span className={CARD_CLASS}>
                  <span className="figure text-[15px] font-semibold text-ink">{option}</span>
                  <span className="text-xs text-ink-2">{STR.gameReview.depth.level[index]}</span>
                  <span className="text-[11px] text-ink-3">
                    {STR.gameReview.depth.estimate[index]}
                  </span>
                </span>
                
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-2 right-2 text-accent-text opacity-0 peer-checked:opacity-100"
                >
                  ✓
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center gap-2">
          <Button onClick={onConfirm}>
            {fill(STR.gameReview.depth.confirm, { depth: String(depth) })}
          </Button>
          <DialogClose>
            <Button variant="ghost">{STR.gameReview.depth.cancel}</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
