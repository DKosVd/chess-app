import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function Pager({
  page,
  totalPages,
  onPrev,
  onNext,
  className,
}: {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label={STR.common.pagerLabel}
      className={cn('flex items-center justify-between gap-4', className)}
    >
      <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={onPrev}>
        {STR.common.prevPage}
      </Button>
      <span role="status" className="figure text-sm text-ink-2">
        {STR.common.pagerPage} {page} {STR.common.pagerOf} {totalPages}
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={onNext}
      >
        {STR.common.nextPage}
      </Button>
    </nav>
  );
}
