import { InteractiveBoard } from '@/features/board/interactive-board';
import { MoveList } from '@/features/analysis/move-list';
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
  const { board, game, position } = useAnalysisScreen();

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row lg:gap-6">
      <InteractiveBoard
        fen={game.fen}
        orientation={board.orientation}
        lightSquare={board.lightSquare}
        darkSquare={board.darkSquare}
        showNotation={board.showNotation}
        squareStyles={game.input.squareStyles}
        onPieceDrop={game.input.makeDrop}
        onSquareClick={game.input.selectSquare}
        promotion={game.input.pendingPromotion}
        onPromotionPick={game.input.promote}
        onPromotionCancel={game.input.cancelPromotion}
      />

      <div className="flex w-full flex-col gap-4 lg:w-80">
        <PositionInput
          text={position.text}
          error={position.error}
          copied={position.copied}
          isOpen={position.isOpen}
          onTextChange={position.setText}
          onToggle={position.toggle}
          onLoad={position.load}
          onLoadStart={position.loadStart}
          onCopyFen={position.copyFen}
        />

        <div className="flex flex-col gap-2">
          <MoveNav
            viewPly={game.viewPly}
            linePly={game.linePly}
            onStart={game.toStart}
            onPrev={game.toPrev}
            onNext={game.toNext}
            onEnd={game.toEnd}
          />
          {game.isViewingPast ? (
            <p className="text-xs text-warning">{STR.analysisBoard.viewPast}</p>
          ) : null}
        </div>

        <MoveList moves={game.moves} viewPly={game.viewPly} onJump={game.jumpTo} />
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
