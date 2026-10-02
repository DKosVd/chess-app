import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';
import { Textarea } from '@/components/ui/textarea';
import { BoardLayout } from '@/features/board/board-layout';
import { GameHistoryNav } from '@/features/board/game-history';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { MoveList } from '@/features/board/move-list';
import {
  useGameReviewImport,
  type GameReviewImport,
} from '@/features/game-review/use-game-review-import';
import {
  useGameReviewViewer,
  type GameReviewViewer,
} from '@/features/game-review/use-game-review-viewer';
import type { ReviewGame } from '@/features/game-review/review-game';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';



const PGN_FIELD_ID = 'game-review-pgn';


const LABEL_CLASS = 'font-mono text-[11px] font-medium tracking-[0.06em] text-ink-3 uppercase';


function GameReviewHeader({ compact = false, meta }: { compact?: boolean; meta?: string | null }) {
  return (
    <PageHeader
      compact={compact}
      title={STR.gameReview.title}
      description={STR.gameReview.lead}
      meta={meta ?? undefined}
    />
  );
}


function PgnForm({
  value,
  error,
  submitLabel,
  onChange,
  onLoad,
}: {
  value: string;
  error: string | null;
  submitLabel: string;
  onChange: (value: string) => void;
  onLoad: () => void;
}) {
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onLoad();
      }}
    >
      <Label htmlFor={PGN_FIELD_ID} className={LABEL_CLASS}>
        {STR.gameReview.pgnLabel}
      </Label>
      <Textarea
        id={PGN_FIELD_ID}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={5}
        placeholder={STR.gameReview.pgnPlaceholder}
        spellCheck={false}
        className="font-mono text-xs"
      />
      <Button type="submit" variant="outline" size="sm" className="self-start">
        {submitLabel}
      </Button>
      {error ? (
        <p role="alert" className="text-xs text-miss-text">
          {error}
        </p>
      ) : null}
    </form>
  );
}


function GameReviewStart({ imp }: { imp: GameReviewImport }) {
  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <GameReviewHeader />
      <section className="rounded-lg border border-border bg-surface p-4">
        <PgnForm
          value={imp.pgnText}
          error={imp.error}
          submitLabel={STR.gameReview.load}
          onChange={imp.setPgnText}
          onLoad={() => imp.load()}
        />
      </section>
    </div>
  );
}


function GameReviewSession({ view, imp }: { view: GameReviewViewer; imp: GameReviewImport }) {
  return (
    <BoardLayout
      header={<GameReviewHeader compact meta={imp.meta} />}
      turn={view.turn}
      flip={view.flip}
      board={
        <InteractiveBoard
          fen={view.fen}
          lastMove={view.lastMove}
          orientation={view.orientation}
          look={view.look}
          showNotation={view.showNotation}
        />
      }
      panel={
        <>
          
          {imp.notices.length > 0 ? (
            <div role="status" className="flex flex-col gap-1">
              {imp.notices.map((notice) => (
                <p key={notice} className="text-xs text-hint-text">
                  {notice}
                </p>
              ))}
            </div>
          ) : null}

          <MoveList
            tokens={view.tokens}
            currentId={view.currentNodeId}
            onJump={view.jumpTo}
            title={STR.gameReview.movesTitle}
            empty={STR.gameReview.movesEmpty}
          />
          <GameHistoryNav
            canPrev={view.canPrev}
            canNext={view.canNext}
            onStart={view.toStart}
            onPrev={view.toPrev}
            onNext={view.toNext}
            onEnd={view.toEnd}
            ply={view.ply}
          />
          
          <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
            <button
              type="button"
              onClick={imp.toggleAnother}
              aria-expanded={imp.anotherOpen}
              className="flex items-center justify-between gap-2 text-left"
            >
              <span className="text-sm font-semibold text-ink">{STR.gameReview.anotherTitle}</span>
              <ChevronDown
                aria-hidden
                className={cn(
                  'size-4 shrink-0 text-ink-2 transition-transform',
                  imp.anotherOpen && 'rotate-180',
                )}
              />
            </button>
            {imp.anotherOpen ? (
              <PgnForm
                value={imp.pgnText}
                error={imp.error}
                submitLabel={STR.gameReview.load}
                onChange={imp.setPgnText}
                onLoad={() => imp.load()}
              />
            ) : null}
          </section>
        </>
      }
    />
  );
}


function GameReviewSessionKeyed({ game, imp }: { game: ReviewGame; imp: GameReviewImport }) {
  const view = useGameReviewViewer(game);
  return <GameReviewSession view={view} imp={imp} />;
}


function GameReviewBody() {
  const imp = useGameReviewImport();

  if (!imp.game) {
    return <GameReviewStart imp={imp} />;
  }

  return <GameReviewSessionKeyed key={imp.game.key} game={imp.game} imp={imp} />;
}

export function GameReviewPage() {
  return <GameReviewBody />;
}
