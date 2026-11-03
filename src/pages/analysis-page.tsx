import { useMemo } from 'react';
import { useLocation } from 'wouter';
import { BoardLayout } from '@/features/board/components/board-layout';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { EnginePanel } from '@/features/analysis/components/engine-panel';
import { EvalBarVertical } from '@/features/analysis/components/eval-bar';
import { HistoryPanel } from '@/features/board/components/history-panel';
import type { MoveListMenu } from '@/features/board/components/move-list';
import { PositionInput } from '@/features/analysis/components/position-input';
import { ExportPgnButton } from '@/features/analysis/components/export-pgn-button';
import { useAnalysisScreen } from '@/features/analysis/hooks/use-analysis-screen';
import { useMoveComment } from '@/features/analysis/hooks/use-move-comment';
import { useMoveEval } from '@/features/analysis/hooks/use-move-eval';
import { GameReviewLink } from '@/features/game-review/components/open-in-game-review';
import { TaskBack } from '@/features/task-actions/components/task-back';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function AnalysisBody() {
  const { board, game, position, engine, quality, pgn, linkError } = useAnalysisScreen();
  const [, navigate] = useLocation();

  
  const comment = useMoveComment({ tree: game.tree, onSave: game.setCommentAt });
  
  const evaluation = useMoveEval({ tree: game.tree, onSave: game.setEvaluationAt });

  
  const menu: MoveListMenu = useMemo(
    () => ({
      canPromote: game.canPromote,
      onPromote: game.promoteAt,
      canPromoteLine: game.canPromoteLine,
      onPromoteLine: game.promoteLineAt,
      onComment: comment.onStart,
      onEvaluate: evaluation.onStart,
      onRemove: game.removeAt,
    }),
    [
      game.canPromote,
      game.promoteAt,
      game.canPromoteLine,
      game.promoteLineAt,
      game.removeAt,
      comment.onStart,
      evaluation.onStart,
    ],
  );

  return (
    <BoardLayout
      
      back={<TaskBack exit={{ label: STR.common.backHome, onExit: () => navigate(ROUTES.home) }} />}
      
      header={<h1 className="sr-only">{STR.analysisBoard.title}</h1>}
      
      turn={null}
      
      flip={board.flip}
      
      listView
      actionsExtra={<ExportPgnButton pgn={pgn} />}
      board={
        
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[auto_minmax(0,1fr)]">
          <div className="hidden w-2.5 lg:col-start-1 lg:row-start-1 lg:block">
            {engine.settings.enabled ? (
              <EvalBarVertical
                score={engine.score}
                turn={game.turn}
                
                orientation={board.orientation}
                className="h-full"
              />
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-1">
            <InteractiveBoard
              fen={game.fen}
              lastMove={game.lastMove}
              orientation={board.orientation}
              look={board.look}
              showNotation={board.showNotation}
              arrows={board.arrows}
              
              
              surfaceMarkup={board.surfaceMarkup}
              
              
              squareStyles={board.squareStyles}
              onPieceDrop={game.input.makeDrop}
              onSquareClick={game.input.selectSquare}
              promotion={game.input.pendingPromotion}
              onPromotionPick={game.input.promote}
              onPromotionCancel={game.input.cancelPromotion}
            />
          </div>
        </div>
      }
      panel={
        <>
          
          {linkError === null ? null : (
            <p role="alert" className="text-xs text-miss-text">
              {linkError}
            </p>
          )}
          
          <div className="flex flex-col gap-2">
            <HistoryPanel
              list={{
                header: (
                  <EnginePanel
                    engine={engine}
                    fen={game.fen}
                    turn={game.turn}
                    onPlayLine={game.playUci}
                  />
                ),
                tokens: game.tokens,
                qualities: quality,
                currentId: game.currentId,
                onJump: game.jumpTo,
                menu,
                comment,
                evaluation,
                focus: game.focus,
                title: STR.analysisBoard.movesTitle,
              }}
              nav={{
                canPrev: game.canPrev,
                canNext: game.canNext,
                canVariation: game.canVariation,
                onStart: game.toStart,
                onPrev: game.toPrev,
                onNext: game.toNext,
                onEnd: game.toEnd,
                onVariation: game.toVariation,
                ply: game.ply,
              }}
            />
            
            <p className="min-h-5 text-xs text-hint-text">
              {game.canNext ? STR.analysisBoard.viewPast : null}
            </p>
            
            {pgn ? <GameReviewLink pgn={pgn} /> : null}
            
            {engine.settings.enabled && game.nodes.length > 0 ? (
              <p className="text-xs text-ink-3">{STR.analysisBoard.qualityHint}</p>
            ) : null}
          </div>

          
          <PositionInput position={position} fen={game.fen} />
        </>
      }
    />
  );
}

export function AnalysisPage() {
  return <AnalysisBody />;
}
