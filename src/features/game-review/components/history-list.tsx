import { CaretRight } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LIST_ROW } from '@/components/ui/list-row';
import { LoadingArea } from '@/components/ui/loader';
import { useAccess } from '@/features/access/hooks/use-access';
import { historyLimitOf } from '@/features/game-review/constants';
import { useGameReviewHistory } from '@/features/game-review/hooks/use-game-review-history';
import { cn } from '@/lib/cn';
import { fill } from '@/lib/fill';
import { STR } from '@/ui/strings';




function HistoryEmpty() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.gameReview.historyEmptyTitle}</CardTitle>
        <CardDescription>{STR.gameReview.historyEmptyText}</CardDescription>
      </CardHeader>
    </Card>
  );
}

export function GameReviewHistoryBody() {
  const history = useGameReviewHistory();
  
  const limit = historyLimitOf(useAccess().plan);

  if (history.failed) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-miss-text">
          {STR.gameReview.historyFailed}
        </p>
        <Button variant="outline" size="sm" type="button" onClick={history.retry}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  if (history.items === null) {
    return (
      <div className="flex flex-col gap-2">
        <p className="sr-only" role="status">
          {STR.gameReview.historyLoading}
        </p>
        <LoadingArea />
      </div>
    );
  }

  if (history.items.length === 0) return <HistoryEmpty />;

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {history.items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              aria-label={`${STR.gameReview.historyOpen}: ${item.label}`}
              className={cn(LIST_ROW, 'text-sm transition-colors hover:bg-surface-2')}
            >
              <span className="figure min-w-0 truncate">{item.label}</span>
              <CaretRight aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-ink-3">
        {fill(STR.gameReview.historyLimit, { limit: String(limit) })}
      </p>
    </div>
  );
}
