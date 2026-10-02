import { PageHeader } from '@/components/ui/page-header';
import { BoardLayout } from '@/features/board/board-layout';
import { GameHistoryNav } from '@/features/board/game-history';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { MoveList } from '@/features/board/move-list';
import { AccuracySummary } from '@/features/game-review/accuracy-summary';
import { ClassificationSummary } from '@/features/game-review/classification-summary';
import { DepthPickerModal } from '@/features/game-review/depth-picker-modal';
import { MoveHint } from '@/features/game-review/move-hint';
import { PartyBlock } from '@/features/game-review/party-block';
import { ReviewRunBlock } from '@/features/game-review/review-run-block';
import { EMPTY_REVIEW_GAME, type ReviewGame } from '@/features/game-review/review-game';
import {
  useGameReviewImport,
  type GameReviewImport,
} from '@/features/game-review/use-game-review-import';
import { useGameReviewScreen } from '@/features/game-review/use-game-review-screen';
import { EvalBarVertical } from '@/features/analysis/eval-bar';
import { STR } from '@/ui/strings';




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


function GameReviewSession({
  game,
  imp,
  autoOpenModal,
}: {
  game: ReviewGame;
  imp: GameReviewImport;
  
  autoOpenModal: boolean;
}) {
  const screen = useGameReviewScreen(game, autoOpenModal);
  const { view, run } = screen;
  const open = imp.game !== null;

  return (
    <>
      <BoardLayout
        header={<GameReviewHeader compact meta={imp.meta} />}
        
        turn={open ? view.turn : null}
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
            
            <PartyBlock
              value={imp.pgnText}
              error={imp.error}
              open={imp.partyOpen}
              onToggle={imp.toggleParty}
              onChange={imp.setPgnText}
              onAnalyze={imp.analyze}
            />

            
            {open ? null : <p className="text-xs text-hint-text">{STR.gameReview.boardAwaiting}</p>}

            {open ? (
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
                <ClassificationSummary
                  counts={run.analysis?.counts ?? null}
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
                <MoveHint hint={screen.hint} score={screen.scoreText} />
              </>
            ) : null}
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


export function GameReviewPage() {
  const imp = useGameReviewImport();
  const game = imp.game ?? EMPTY_REVIEW_GAME;

  return (
    <GameReviewSession
      key={`${game.key}#${imp.loadCount}`}
      game={game}
      imp={imp}
      autoOpenModal={imp.analyzeIntent}
    />
  );
}
