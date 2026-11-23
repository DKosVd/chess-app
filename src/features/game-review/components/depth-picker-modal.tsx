import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { STR } from '@/ui/strings';
import { DepthChoice } from '@/features/game-review/components/depth-choice';
import { fill } from '@/lib/fill';
import type { AnalysisDepth } from '@/features/game-review/utils/depth';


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
      
      <DialogContent
        layer="viewport"
        
        outsideClick="keep"
        className="w-full max-w-md items-stretch"
      >
        <DialogTitle className="text-[19px] font-semibold tracking-[-0.01em] text-ink">
          {STR.gameReview.depth.title}
        </DialogTitle>
        <DepthChoice depth={depth} onSelect={onSelect} />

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
