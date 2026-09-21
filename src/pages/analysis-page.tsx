import { useMemo, type ReactNode } from 'react';
import { FlipHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { BoardLayout } from '@/features/board/board-layout';
import { GameHistoryNav } from '@/features/board/game-history';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { EnginePanel } from '@/features/analysis/engine-panel';
import { EvalBarVertical } from '@/features/analysis/eval-bar';
import { MoveList, type MoveListMenu } from '@/features/board/move-list';
import { PositionInput } from '@/features/analysis/position-input';
import { useAnalysisScreen } from '@/features/analysis/use-analysis-screen';
import { STR } from '@/ui/strings';




function AnalysisHeader() {
  return <PageHeader title={STR.analysisBoard.title} description={STR.analysisBoard.lead} />;
}


function AnalysisBody({ header }: { header: ReactNode }) {
  const { board, game, position, engine, quality } = useAnalysisScreen();

  
  const menu: MoveListMenu = useMemo(
    () => ({
      canPromote: game.canPromote,
      onPromote: game.promoteAt,
      onRemove: game.removeAt,
    }),
    [game.canPromote, game.promoteAt, game.removeAt],
  );

  return (
    <BoardLayout
      
      header={header}
      turn={game.turn}
      
      board={
        
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[auto_minmax(0,1fr)]">
          <div className="hidden w-2.5 lg:col-start-1 lg:row-start-1 lg:block">
            {engine.settings.enabled ? (
              <EvalBarVertical score={engine.score} turn={game.turn} className="h-full" />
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
              squareStyles={game.input.squareStyles}
              onPieceDrop={game.input.makeDrop}
              onSquareClick={game.input.selectSquare}
              promotion={game.input.pendingPromotion}
              onPromotionPick={game.input.promote}
              onPromotionCancel={game.input.cancelPromotion}
            />
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={board.isFlipped}
                onClick={board.flip}
              >
                <FlipHorizontal aria-hidden />
                {STR.analysisBoard.flipBoard}
              </Button>
            </div>
          </div>

          
          <div className="min-w-0 lg:col-start-2 lg:row-start-2">
            <PositionInput position={position} />
          </div>
        </div>
      }
      panel={
        <>
          <EnginePanel engine={engine} fen={game.fen} turn={game.turn} onPlayLine={game.playUci} />

          
          <div className="flex flex-col gap-2">
            <GameHistoryNav
              canPrev={game.canPrev}
              canNext={game.canNext}
              canVariation={game.canVariation}
              onStart={game.toStart}
              onPrev={game.toPrev}
              onNext={game.toNext}
              onEnd={game.toEnd}
              onVariation={game.toVariation}
              ply={game.ply}
            />
            
            <p className="min-h-5 text-xs text-hint">
              {game.canNext ? STR.analysisBoard.viewPast : null}
            </p>
            <MoveList
              tokens={game.tokens}
              qualities={quality}
              currentId={game.currentId}
              onJump={game.jumpTo}
              menu={menu}
              focus={game.focus}
              title={STR.analysisBoard.movesTitle}
              empty={STR.analysisBoard.movesEmpty}
            />
            
            {engine.settings.enabled && game.nodes.length > 0 ? (
              <p className="text-xs text-ink-3">{STR.analysisBoard.qualityHint}</p>
            ) : null}
          </div>
        </>
      }
    />
  );
}

export function AnalysisPage() {
  return <AnalysisBody header={<AnalysisHeader />} />;
}
