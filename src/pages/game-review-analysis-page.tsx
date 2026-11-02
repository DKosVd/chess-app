import { useLocation } from 'wouter';
import { BoardLayout } from '@/features/board/components/board-layout';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { DepthPickerModal } from '@/features/game-review/components/depth-picker-modal';
import { GameReviewSetupDialog } from '@/features/game-review/components/setup-dialog';
import { GameSummary } from '@/features/game-review/components/game-summary';
import { LabelBadge } from '@/features/game-review/components/label-badge';
import { MoveHint } from '@/features/game-review/components/move-hint';
import { classificationLabel } from '@/features/game-review/utils/classification-label';
import { PartyRow } from '@/features/game-review/components/party-row';
import { SavedAnalysisNote } from '@/features/game-review/components/saved-analysis-note';
import { ReviewRunBlock } from '@/features/game-review/components/review-run-block';
import { SaveNote } from '@/features/game-review/components/save-note';
import { useGameAnalysisSave } from '@/features/game-review/hooks/use-game-analysis-save';
import { TaskBack } from '@/features/task-actions/components/task-back';
import { ROUTES } from '@/routes';
import {
  useSavedAnalysis,
  type SavedAnalysis,
} from '@/features/game-review/hooks/use-saved-analysis';
import { EMPTY_REVIEW_GAME, type ReviewGame } from '@/features/game-review/utils/review-game';
import { analysisFromAnnotatedPgn } from '@/features/game-review/utils/analysis-from-pgn';
import { DEPTH_VALUES, type AnalysisDepth } from '@/features/game-review/utils/depth';
import type { ReviewAnalysis } from '@/features/game-review/utils/classify-game';
import {
  useGameReviewImport,
  type GameReviewImport,
} from '@/features/game-review/hooks/use-game-review-import';
import { useGameReviewScreen } from '@/features/game-review/hooks/use-game-review-screen';
import { EvalBarVertical } from '@/features/analysis/components/eval-bar';
import { STR } from '@/ui/strings';




function restoredAnalysis(
  game: ReviewGame,
): { analysis: ReviewAnalysis; depth: AnalysisDepth | null } | null {
  const analysis = analysisFromAnnotatedPgn(game);
  if (!analysis) return null;
  const raw = game.headers.Depth?.trim();
  const depth = DEPTH_VALUES.find((value) => String(value) === raw) ?? null;
  return { analysis, depth };
}


function GameReviewSession({
  game,
  imp,
  autoStartDepth,
  saved,
}: {
  game: ReviewGame;
  imp: GameReviewImport;
  
  autoStartDepth: AnalysisDepth | null;
  
  saved: SavedAnalysis;
}) {
  const screen = useGameReviewScreen(
    game,
    autoStartDepth,
    
    
    saved.status === 'ready' ? restoredAnalysis(game) : null,
  );
  const save = useGameAnalysisSave(game, screen.run);
  const { view, run } = screen;
  const [, navigate] = useLocation();
  const open = imp.game !== null;

  return (
    <>
      <BoardLayout
        
        back={
          <TaskBack
            exit={{ label: STR.gameReview.backToList, onExit: () => navigate(ROUTES.gameReview) }}
          />
        }
        
        header={<h1 className="sr-only">{STR.gameReview.title}</h1>}
        
        
        turn={null}
        flip={view.flip}
        board={
          
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[auto_minmax(0,1fr)]">
            <div className="hidden w-2.5 lg:col-start-1 lg:row-start-1 lg:block">
              {run.analysis ? (
                <EvalBarVertical
                  score={screen.score}
                  turn={view.turn}
                  
                  orientation={view.orientation}
                  className="h-full"
                />
              ) : null}
            </div>
            <div className="flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-1">
              <InteractiveBoard
                fen={view.fen}
                lastMove={view.lastMove}
                orientation={view.orientation}
                look={view.look}
                showNotation={view.showNotation}
                
                pieceBadge={
                  view.lastMove && screen.label
                    ? {
                        square: view.lastMove.to,
                        title: classificationLabel(screen.label),
                        marker: (
                          <>
                            <LabelBadge label={screen.label} />
                            {screen.scoreText ? (
                              <span className="figure text-[11px] text-ink-2">
                                {screen.scoreText}
                              </span>
                            ) : null}
                          </>
                        ),
                      }
                    : null
                }
              />
            </div>
          </div>
        }
        panel={
          <>
            
            {imp.savedId === null ? (
              <PartyRow loaded={open} meta={imp.meta} onOpen={imp.openSetup} />
            ) : null}

            
            <SavedAnalysisNote saved={saved} />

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
                
                <SaveNote status={save.status} onRetry={save.retry} />
                
                <MoveHint hint={screen.hint} score={screen.scoreText} label={screen.label} />
                <GameSummary
                  accuracy={run.analysis?.accuracy ?? null}
                  depth={run.depth}
                  partial={screen.partial}
                  counts={run.analysis?.counts ?? null}
                  restored={run.restored}
                  depthKnown={run.depthKnown}
                />

                <HistoryPanel
                  list={{
                    tokens: view.tokens,
                    currentId: view.currentNodeId,
                    onJump: view.jumpTo,
                    annotationOf: screen.annotationOf,
                    title: STR.gameReview.movesTitle,
                  }}
                  nav={{
                    canPrev: view.canPrev,
                    canNext: view.canNext,
                    onStart: view.toStart,
                    onPrev: view.toPrev,
                    onNext: view.toNext,
                    onEnd: view.toEnd,
                    ply: view.ply,
                  }}
                />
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


export function GameReviewAnalysisPage() {
  const imp = useGameReviewImport();
  
  
  const saved = useSavedAnalysis(imp.savedId, imp.load);
  const game = imp.game ?? EMPTY_REVIEW_GAME;

  return (
    <>
      <div inert={imp.setupOpen || undefined}>
        <GameReviewSession
          key={`${game.key}#${imp.loadCount}`}
          game={game}
          imp={imp}
          autoStartDepth={imp.startDepth}
          saved={saved}
        />
      </div>
      
      <GameReviewSetupDialog
        open={imp.setupOpen}
        value={imp.pgnText}
        error={imp.error}
        depth={imp.setupDepth}
        engineReady={imp.engineReady}
        onChange={imp.setPgnText}
        onSelectDepth={imp.selectSetupDepth}
        onConfirm={() => imp.analyze(imp.pgnText, imp.setupDepth)}
        onClose={imp.closeSetup}
      />
    </>
  );
}
