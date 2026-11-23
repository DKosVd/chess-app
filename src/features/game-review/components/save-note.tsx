import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import type { AnalysisSaveStatus } from '@/features/game-review/hooks/use-game-analysis-save';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function SaveNote({ status, onRetry }: { status: AnalysisSaveStatus; onRetry: () => void }) {
  if (status === 'idle') return null;

  if (status === 'saving') {
    return (
      <p role="status" className="text-[15px] text-ink-3">
        {STR.gameReview.saveSaving}
      </p>
    );
  }

  if (status === 'saved') {
    return (
      <p className="text-[15px] text-ink-3">
        {STR.gameReview.saveSaved}{' '}
        <Link href={ROUTES.gameReview} className="text-ink underline underline-offset-2">
          {STR.gameReview.saveLink}
        </Link>
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <p role="alert" className="text-[15px] text-miss-text">
        {STR.gameReview.saveFailed}
      </p>
      <Button variant="outline" size="sm" type="button" onClick={onRetry}>
        {STR.common.retry}
      </Button>
    </div>
  );
}
