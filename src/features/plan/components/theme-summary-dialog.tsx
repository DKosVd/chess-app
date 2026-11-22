import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { STR } from '@/ui/strings';
import type { ThemeRunSummary } from '@/features/plan/hooks/use-theme-run';
import { useRunSummaryDialog } from '@/features/plan/hooks/use-run-summary-dialog';
import { leadOf, moodOf } from '@/features/plan/utils/run-summary';
import { RunFace } from './run-face';
import { ThemeRunFigures } from './theme-runner';


export function ThemeSummaryDialog({
  summary,
  onBackToList,
}: {
  summary: ThemeRunSummary;
  onBackToList: () => void;
}) {
  const { open, onOpenChange } = useRunSummaryDialog();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      
      <DialogContent
        layer="viewport"
        overlay="attention"
        className="w-full max-w-sm gap-4 p-5 sm:p-6"
      >
        <RunFace mood={moodOf(summary)} />
        <DialogTitle className="text-center text-base font-semibold text-ink">
          {STR.daily.runTitle}
        </DialogTitle>
        <p className="text-center text-sm text-ink-2">{leadOf(summary)}</p>
        <ThemeRunFigures summary={summary} />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              
              
              onOpenChange(false);
              onBackToList();
            }}
          >
            {STR.daily.backToPlan}
          </Button>
          
          <DialogClose>
            <Button type="button" size="sm" variant="ghost">
              {STR.common.close}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
