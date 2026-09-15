import { useMemo } from 'react';
import { FlipHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { EnginePanel } from '@/features/analysis/engine-panel';
import { EvalBarHorizontal, EvalBarVertical } from '@/features/analysis/eval-bar';
import { MoveList, type MoveListMenu } from '@/features/analysis/move-list';
import { MoveNav } from '@/features/analysis/nav-controls';
import { PositionInput } from '@/features/analysis/position-input';
import { useAnalysisScreen } from '@/features/analysis/use-analysis-screen';
import { STR } from '@/ui/strings';




function AnalysisHeader() {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.analysisBoard.kicker}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.analysisBoard.title}
      </h2>
      <p className="mt-2 text-sm text-ink-muted">{STR.analysisBoard.lead}</p>
    </div>
  );
}


function AnalysisBody() {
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
    <div className="flex flex-col items-start gap-4 lg:flex-row lg:gap-6">
      
      <div className="flex w-full min-w-0 flex-col gap-2 lg:flex-1">
        
        <div className="h-2 w-full max-w-[560px] lg:hidden">
          {engine.settings.enabled ? (
            <EvalBarHorizontal score={engine.score} turn={game.turn} />
          ) : null}
        </div>
        <div className="flex min-w-0 gap-3">
          
          <div className="hidden w-2.5 shrink-0 lg:flex">
            {engine.settings.enabled ? (
              <EvalBarVertical score={engine.score} turn={game.turn} className="flex-1" />
            ) : null}
          </div>
          <InteractiveBoard
            fen={game.fen}
            orientation={board.orientation}
            lightSquare={board.lightSquare}
            darkSquare={board.darkSquare}
            showNotation={board.showNotation}
            arrows={board.arrows}
            squareStyles={game.input.squareStyles}
            onPieceDrop={game.input.makeDrop}
            onSquareClick={game.input.selectSquare}
            promotion={game.input.pendingPromotion}
            onPromotionPick={game.input.promote}
            onPromotionCancel={game.input.cancelPromotion}
          />
        </div>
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
          <p className="text-xs text-ink-faint">{STR.analysisBoard.arrowsHint}</p>
        </div>
      </div>

      <div className="flex w-full min-w-0 flex-col gap-4 lg:w-80 lg:shrink-0">
        <PositionInput position={position} />

        <EnginePanel engine={engine} fen={game.fen} turn={game.turn} onPlayLine={game.playUci} />

        <div className="flex flex-col gap-2">
          <MoveNav
            ply={game.ply}
            canPrev={game.canPrev}
            canNext={game.canNext}
            canVariation={game.canVariation}
            onStart={game.toStart}
            onPrev={game.toPrev}
            onNext={game.toNext}
            onEnd={game.toEnd}
            onVariation={game.toVariation}
          />
          <p className="text-xs text-ink-faint">{STR.analysisBoard.keysHint}</p>
          
          {game.canNext ? (
            <p className="text-xs text-warning">{STR.analysisBoard.viewPast}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <MoveList
            tokens={game.tokens}
            qualities={quality}
            currentId={game.currentId}
            onJump={game.jumpTo}
            menu={menu}
            focus={game.focus}
          />
          
          {engine.settings.enabled && game.nodes.length > 0 ? (
            <p className="text-xs text-ink-faint">{STR.analysisBoard.qualityHint}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function AnalysisPage() {
  return (
    <div className="flex flex-col gap-6">
      <AnalysisHeader />
      <AnalysisBody />
    </div>
  );
}
