import { ArrowLeft, BookOpen } from 'lucide-react';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Meter } from '@/components/ui/meter';
import { Tooltip } from '@/components/ui/tooltip';
import type { CourseExplorerMove } from '@/api/catalog';
import { HistoryPanel } from '@/features/board/components/history-panel';
import type { MoveListToken } from '@/lib/move-tree';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';




function BookToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <Tooltip label={open ? STR.catalog.explorer.hideBook : STR.catalog.explorer.showBook}>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 shrink-0 text-ink-2"
        
        aria-label={STR.catalog.explorer.bookToggle}
        aria-pressed={open}
        onClick={onToggle}
      >
        <BookOpen aria-hidden="true" />
      </Button>
    </Tooltip>
  );
}


function BookMoveRow({
  move,
  onPlay,
  onHover,
  onHoverEnd,
}: {
  move: CourseExplorerMove;
  onPlay: (move: CourseExplorerMove) => void;
  
  onHover: (move: CourseExplorerMove) => void;
  onHoverEnd: () => void;
}) {
  return (
    <li className="list-none">
      <button
        type="button"
        onClick={() => onPlay(move)}
        
        onMouseEnter={() => onHover(move)}
        onMouseLeave={onHoverEnd}
        onFocus={() => onHover(move)}
        onBlur={onHoverEnd}
        
        aria-label={`${move.san}: ${move.lines} ${pluralForm(move.lines, STR.catalog.explorer.linesForms)}, ${STR.catalog.explorer.lineShare} ${move.percent}%`}
        className="flex w-full flex-col gap-1.5 rounded-md border border-border bg-surface-2 px-3 py-2 text-left transition-colors hover:border-border-strong hover:bg-surface-3"
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="machine text-[15px] font-medium text-ink">{move.san}</span>
          <span className="text-[13px] text-ink-2">
            {move.lines} {pluralForm(move.lines, STR.catalog.explorer.linesForms)}
          </span>
        </span>
        <Meter percent={move.percent} label={STR.catalog.explorer.lineShare} />
      </button>
    </li>
  );
}


function BookView({
  moves,
  isLoading,
  isError,
  onPlay,
  onHover,
  onHoverEnd,
  onRetry,
}: {
  moves: readonly CourseExplorerMove[];
  isLoading: boolean;
  isError: boolean;
  onPlay: (move: CourseExplorerMove) => void;
  onHover: (move: CourseExplorerMove) => void;
  onHoverEnd: () => void;
  onRetry: () => void;
}) {
  if (isError) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p role="alert" className="text-[13px] text-miss-text">
          {STR.catalog.explorer.bookError}
        </p>
        <Button type="button" size="sm" variant="outline" onClick={onRetry}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <p role="status" className="text-[13px] text-ink-2">
        {STR.catalog.explorer.bookLoading}
      </p>
    );
  }

  if (moves.length === 0) {
    return <p className="text-[13px] text-ink-2">{STR.catalog.explorer.bookEmpty}</p>;
  }

  return (
    <ul className="flex flex-col gap-1.5" aria-label={STR.catalog.explorer.bookTitle}>
      {moves.map((move) => (
        <BookMoveRow
          key={move.uci}
          move={move}
          onPlay={onPlay}
          onHover={onHover}
          onHoverEnd={onHoverEnd}
        />
      ))}
    </ul>
  );
}


export function CourseExplorerPanel({
  bookOpen,
  onToggleBook,
  book,
  history,
  onPlay,
  onHover,
  onHoverEnd,
  courseHref,
}: {
  bookOpen: boolean;
  onToggleBook: () => void;
  book: {
    moves: readonly CourseExplorerMove[];
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
  };
  
  history: {
    tokens: MoveListToken[];
    currentId: string | null;
    viewing: boolean;
    canPrev: boolean;
    canNext: boolean;
    onJump: (nodeId: string) => void;
    onStart: () => void;
    onPrev: () => void;
    onNext: () => void;
    onEnd: () => void;
  };
  onPlay: (move: CourseExplorerMove) => void;
  onHover: (move: CourseExplorerMove) => void;
  onHoverEnd: () => void;
  courseHref: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      {bookOpen ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            {STR.catalog.explorer.bookTitle}
          </h2>
          <BookView
            moves={book.moves}
            isLoading={book.isLoading}
            isError={book.isError}
            onPlay={onPlay}
            onHover={onHover}
            onHoverEnd={onHoverEnd}
            onRetry={book.refetch}
          />
        </section>
      ) : null}
      <HistoryPanel
        list={{
          tokens: history.tokens,
          currentId: history.currentId,
          onJump: history.onJump,
          title: STR.catalog.explorer.movesLabel,
        }}
        nav={{
          canPrev: history.canPrev,
          canNext: history.canNext,
          onStart: history.onStart,
          onPrev: history.onPrev,
          onNext: history.onNext,
          onEnd: history.onEnd,
        }}
        extra={<BookToggle open={bookOpen} onToggle={onToggleBook} />}
      />
      {history.viewing ? (
        <p role="status" className="text-[13px] text-hint-text">
          {STR.catalog.explorer.viewingHint}
        </p>
      ) : null}
      <Link
        href={courseHref}
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {STR.catalog.explorer.backToCourse}
      </Link>
    </div>
  );
}
