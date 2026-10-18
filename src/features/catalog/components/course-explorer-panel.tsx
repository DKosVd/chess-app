import { ArrowLeft, BookOpen, ListOrdered } from 'lucide-react';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Meter } from '@/components/ui/meter';
import { Segmented } from '@/components/ui/segmented';
import type { CourseExplorerMove } from '@/api/catalog';
import { BoardActionsRow } from '@/features/board/components/board-actions';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import type { ExplorerTab } from '@/features/catalog/hooks/use-course-explorer';



const TAB_OPTIONS: readonly { value: ExplorerTab; label: string; icon: React.ReactNode }[] = [
  {
    value: 'book',
    label: STR.catalog.explorer.tabs.book,
    icon: <BookOpen aria-hidden="true" className="size-4" />,
  },
  {
    value: 'moves',
    label: STR.catalog.explorer.tabs.moves,
    icon: <ListOrdered aria-hidden="true" className="size-4" />,
  },
];


function BookMoveRow({
  move,
  onPlay,
}: {
  move: CourseExplorerMove;
  onPlay: (move: CourseExplorerMove) => void;
}) {
  return (
    <li className="list-none">
      <button
        type="button"
        onClick={() => onPlay(move)}
        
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
  onRetry,
}: {
  moves: readonly CourseExplorerMove[];
  isLoading: boolean;
  isError: boolean;
  onPlay: (move: CourseExplorerMove) => void;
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
        <BookMoveRow key={move.uci} move={move} onPlay={onPlay} />
      ))}
    </ul>
  );
}


function MovesView({ played, onReset }: { played: readonly string[]; onReset: () => void }) {
  if (played.length === 0) {
    return <p className="text-[13px] text-ink-2">{STR.catalog.explorer.bookEmpty}</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="machine text-[13px] leading-relaxed text-ink">
        {played.map((san, index) => (
          <span key={`${san}-${index}`}>
            {index % 2 === 0 ? `${index / 2 + 1}. ` : ''}
            {san}{' '}
          </span>
        ))}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="self-start text-xs text-ink-2 transition-colors hover:text-ink"
      >
        {STR.catalog.explorer.reset}
      </button>
    </div>
  );
}


export function CourseExplorerPanel({
  tab,
  onTabChange,
  book,
  played,
  onPlay,
  onReset,
  courseHref,
}: {
  tab: ExplorerTab;
  onTabChange: (next: ExplorerTab) => void;
  book: {
    moves: readonly CourseExplorerMove[];
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
  };
  played: readonly string[];
  onPlay: (move: CourseExplorerMove) => void;
  onReset: () => void;
  courseHref: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Segmented
        label={STR.catalog.explorer.tabsLabel}
        value={tab}
        onChange={onTabChange}
        options={TAB_OPTIONS}
        size="sm"
        className="self-start"
      />
      {tab === 'book' ? (
        <BookView
          moves={book.moves}
          isLoading={book.isLoading}
          isError={book.isError}
          onPlay={onPlay}
          onRetry={book.refetch}
        />
      ) : (
        <MovesView played={played} onReset={onReset} />
      )}
      <div className="flex items-center gap-2">
        <BoardActionsRow />
        <Link
          href={courseHref}
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'ml-auto')}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {STR.catalog.explorer.backToCourse}
        </Link>
      </div>
    </div>
  );
}
