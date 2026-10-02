import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';
import { Textarea } from '@/components/ui/textarea';
import { BoardLayout } from '@/features/board/board-layout';
import { GameHistoryNav } from '@/features/board/game-history';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { MoveList } from '@/features/board/move-list';
import { AccuracySummary } from '@/features/game-review/accuracy-summary';
import { DepthPickerModal } from '@/features/game-review/depth-picker-modal';
import { MoveHint } from '@/features/game-review/move-hint';
import { ReviewRunBlock } from '@/features/game-review/review-run-block';
import type { ReviewGame } from '@/features/game-review/review-game';
import {
  useGameReviewImport,
  type GameReviewImport,
} from '@/features/game-review/use-game-review-import';
import { useGameReviewScreen } from '@/features/game-review/use-game-review-screen';
import { EvalBarVertical } from '@/features/analysis/eval-bar';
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
    <div className="mx-auto flex w-full max-w-160 flex-col gap-4">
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


function GameReviewSession({ game, imp }: { game: ReviewGame; imp: GameReviewImport }) {
  const screen = useGameReviewScreen(game);
  const { view, run } = screen;

  return (
    <>
      <BoardLayout
        header={<GameReviewHeader compact meta={imp.meta} />}
        turn={view.turn}
        flip={view.flip}
        board={
          
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[auto_minmax(0,1fr)]">
            <div className="hidden w-2.5 lg:col-start-1 lg:row-start-1 lg:block">
              {run.analysis ? (
                <EvalBarVertical score={screen.score} turn={view.turn} className="h-full" />
              ) : null}
            </div>
            <div className="flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-1">
              <InteractiveBoard
                fen={view.fen}
                lastMove={view.lastMove}
                orientation={view.orientation}
                look={view.look}
                showNotation={view.showNotation}
              />
            </div>
          </div>
        }
        panel={
          <>
            
            {imp.notices.length > 0 ? (
              <div className="flex flex-col gap-1">
                {imp.notices.map((notice) => (
                  <p key={notice} className="text-xs text-hint-text">
                    {notice}
                  </p>
                ))}
              </div>
            ) : null}

            
            <ReviewRunBlock run={run} onAnalyze={screen.openModal} onRetry={run.retry} />
            <AccuracySummary
              accuracy={run.analysis?.accuracy ?? null}
              depth={run.depth}
              partial={screen.partial}
            />

            <MoveList
              tokens={view.tokens}
              currentId={view.currentNodeId}
              onJump={view.jumpTo}
              annotationOf={screen.annotationOf}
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
            <MoveHint hint={screen.hint} />

            
            <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
              <button
                type="button"
                onClick={imp.toggleAnother}
                aria-expanded={imp.anotherOpen}
                className="flex items-center justify-between gap-2 text-left"
              >
                <span className="text-sm font-semibold text-ink">
                  {STR.gameReview.anotherTitle}
                </span>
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

      
      <DepthPickerModal
        open={screen.modalOpen}
        depth={screen.depth}
        onSelect={screen.selectDepth}
        onConfirm={() => {
          run.start(screen.depth);
          screen.closeModal();
        }}
        onClose={screen.closeModal}
      />
    </>
  );
}


function GameReviewBody() {
  const imp = useGameReviewImport();

  if (!imp.game) {
    return <GameReviewStart imp={imp} />;
  }

  return <GameReviewSession key={imp.game.key} game={imp.game} imp={imp} />;
}

export function GameReviewPage() {
  return <GameReviewBody />;
}
