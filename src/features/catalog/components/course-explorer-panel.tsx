import { ArrowLeft, BookOpen } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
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


const BOOK_GRID = 'grid grid-cols-[minmax(0,1fr)_4rem_3.5rem] items-baseline gap-2 px-2.5';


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
        
        aria-label={`${move.san}: ${move.lines} ${pluralForm(move.lines, STR.catalog.explorer.linesForms)}, ${STR.catalog.explorer.bookColumns.games} ${move.percent}%`}
        className={cn(
          BOOK_GRID,
          
          
          
          'w-full py-1.5 text-left transition-colors hover:bg-surface-3',
        )}
      >
        <span className="machine truncate text-[15px] font-medium text-ink">{move.san}</span>
        <span className="text-right text-[13px] text-ink-2 tabular-nums">{move.lines}</span>
        <span className="text-right text-[13px] text-ink-2 tabular-nums">{move.percent}%</span>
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
      <div className="flex flex-col gap-1.5">
        {[0, 1, 2].map((row) => (
          <div key={row} aria-hidden className={cn(BOOK_GRID, 'py-1.5')}>
            <span className="h-3.5 w-12 rounded-sm bg-surface-3 motion-safe:animate-pulse" />
            <span className="h-3.5 w-6 justify-self-end rounded-sm bg-surface-3 motion-safe:animate-pulse" />
            <span className="h-3.5 w-8 justify-self-end rounded-sm bg-surface-3 motion-safe:animate-pulse" />
          </div>
        ))}
        <Loader size="sm" label={STR.catalog.explorer.bookLoading} className="self-center" />
      </div>
    );
  }

  if (moves.length === 0) {
    return <p className="text-[13px] text-ink-2">{STR.catalog.explorer.bookEmpty}</p>;
  }

  return (
    <div className="flex flex-col gap-1">
      
      <div
        aria-hidden
        className={cn(
          BOOK_GRID,
          
          
          'sticky top-0 z-10 border-b border-border bg-surface pb-1.5 font-mono text-[11px] font-medium tracking-[0.06em] text-ink-3 uppercase',
        )}
      >
        <span>{STR.catalog.explorer.bookColumns.move}</span>
        <span className="text-right">{STR.catalog.explorer.bookColumns.lines}</span>
        <span className="text-right">{STR.catalog.explorer.bookColumns.games}</span>
      </div>
      <ul
        className="flex flex-col divide-y divide-border"
        aria-label={STR.catalog.explorer.bookTitle}
      >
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
    </div>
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
  engineHeader,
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
  
  engineHeader?: ReactNode;
  courseHref: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <HistoryPanel
        list={{
          tokens: history.tokens,
          currentId: history.currentId,
          onJump: history.onJump,
          title: STR.catalog.explorer.movesLabel,
          
          
          header: engineHeader,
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
        
        bottom={
          bookOpen ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              <BookView
                moves={book.moves}
                isLoading={book.isLoading}
                isError={book.isError}
                onPlay={onPlay}
                onHover={onHover}
                onHoverEnd={onHoverEnd}
                onRetry={book.refetch}
              />
            </div>
          ) : undefined
        }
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
