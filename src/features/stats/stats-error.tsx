import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';


export function StatsError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p role="alert" className="text-sm text-miss-text">
        {STR.stats.errorLoad}
      </p>
      <Button variant="outline" size="sm" type="button" onClick={onRetry}>
        {STR.common.retry}
      </Button>
    </div>
  );
}
