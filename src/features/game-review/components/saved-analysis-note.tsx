import { Button } from '@/components/ui/button';
import { ReviewReport } from '@/features/game-review/components/review-report';
import type { SavedAnalysis } from '@/features/game-review/hooks/use-saved-analysis';
import { STR } from '@/ui/strings';


export function SavedAnalysisNote({ saved }: { saved: SavedAnalysis }) {
  if (saved.status === 'failed') {
    return (
      <div className="flex flex-col items-start gap-1.5">
        <p role="alert" className="text-[13px] text-miss-text">
          {STR.gameReview.savedFailed}
        </p>
        <Button variant="outline" size="sm" type="button" onClick={saved.retry}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  if (saved.report === null) return null;
  return <ReviewReport text={saved.report} />;
}
