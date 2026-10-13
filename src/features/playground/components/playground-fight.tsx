import { Link, useLocation } from 'wouter';
import { Flag, Play, RotateCcw, Undo2 } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import { GameReviewLink } from '@/features/game-review/components/open-in-game-review';
import { BoardLayout } from '@/features/board/components/board-layout';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { orientationForSide, turnOf } from '@/features/board/utils/chess-utils';
import { usePlayedHistory } from '@/features/session/hooks/use-played-history';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { TaskBack } from '@/features/task-actions/components/task-back';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { NEUTRAL_TONE_CLASS, VERDICT_REGION_CLASS } from '@/ui/tone';
import { BossPortrait } from './boss-portrait';
import { bossHref, PLAYGROUND_HREF, START_FEN } from '@/features/playground/constants';
import { fightPgnOf } from '@/features/playground/utils/fight-record';
import { eloLabel, nextBoss, type BossProfile } from '@/features/playground/utils/boss-profile';
import type { FightOutcome, FightReason } from '@/features/playground/utils/outcome';
import {
  searchProblem,
  usePlaygroundFight,
  type PlaygroundFight,
} from '@/features/playground/hooks/use-playground-fight';




function BossHeader({ boss }: { boss: BossProfile }) {
  const texts = STR.playground.bosses[boss.id];
  return (
    <div className="flex items-start gap-3">
      <BossPortrait boss={boss} />
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {texts.name}
        </h1>
        <p className="figure text-[13px] text-ink-2">{eloLabel(boss)}</p>
        <p className="text-[13px] text-ink-2">{texts.challenge}</p>
      </div>
    </div>
  );
}


function SideChoice({ onChoose }: { onChoose: (choice: 'w' | 'b' | 'random') => void }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="text-[15px] font-semibold text-ink">{STR.playground.chooseSideTitle}</p>
        <p className="text-[13px] text-ink-3">{STR.playground.chooseSideHint}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => onChoose('w')}>
          <Play aria-hidden="true" />
          {STR.playground.chooseWhite}
        </Button>
        <Button type="button" variant="secondary" onClick={() => onChoose('b')}>
          <Play aria-hidden="true" />
          {STR.playground.chooseBlack}
        </Button>
        <Button type="button" variant="outline" onClick={() => onChoose('random')}>
          <RotateCcw aria-hidden="true" />
          {STR.playground.chooseRandom}
        </Button>
      </div>
    </div>
  );
}


function BossStatus({ fight }: { fight: PlaygroundFight }) {
  const problem = searchProblem(fight.search);

  if (problem) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-miss-text">
          {problem === 'unsupported'
            ? STR.playground.engineUnsupported
            : problem === 'no-move'
              ? STR.playground.noBossMove
              : STR.playground.engineError}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={fight.search.retry}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  
  
  if (fight.phase !== 'fight' || fight.turn === fight.side) return null;

  return (
    <p role="status" className="text-[13px] text-ink-2">
      {STR.playground.thinking}
      
      {fight.search.depth > 0 ? (
        <>
          {' · '}
          <span aria-hidden="true" className="figure">
            {STR.playground.thinkingDepth} {fight.search.depth}
          </span>
        </>
      ) : null}
      <span aria-hidden="true">…</span>
    </p>
  );
}


function verdictText(outcome: FightOutcome): { headline: string; reason: string | null } {
  const reasonOf: Record<FightReason, string | null> = {
    checkmate: STR.playground.reasonCheckmate,
    stalemate: STR.playground.reasonStalemate,
    repetition: STR.playground.reasonRepetition,
    fifty: STR.playground.reasonFifty,
    material: STR.playground.reasonMaterial,
    resign: null,
  };
  if (outcome.kind === 'win') {
    
    
    return { headline: STR.playground.winText, reason: reasonOf[outcome.reason] };
  }
  if (outcome.kind === 'loss') {
    return {
      headline:
        outcome.reason === 'resign' ? STR.playground.surrenderText : STR.playground.lossText,
      reason: reasonOf[outcome.reason],
    };
  }
  return { headline: STR.playground.drawText, reason: reasonOf[outcome.reason] };
}


function Verdict({ fight, onRestart }: { fight: PlaygroundFight; onRestart: () => void }) {
  if (!fight.outcome) return null;

  const { headline, reason } = verdictText(fight.outcome);
  const texts = STR.playground.bosses[fight.boss.id];
  const line =
    fight.outcome.kind === 'win'
      ? texts.resign
      : fight.outcome.kind === 'loss'
        ? texts.victory
        : texts.draw;
  
  const pgn = fightPgnOf(START_FEN, fight.sans);
  const next = fight.outcome.kind === 'win' ? nextBoss(fight.boss) : null;

  return (
    <div className="flex flex-col gap-3">
      <p
        role="status"
        className={cn(
          'rounded-md border px-3 py-2 text-sm font-medium',
          fight.outcome.kind === 'win'
            ? VERDICT_REGION_CLASS.success
            : fight.outcome.kind === 'loss'
              ? VERDICT_REGION_CLASS.danger
              : NEUTRAL_TONE_CLASS,
        )}
      >
        {headline}
        {reason ? <span className="font-normal"> {reason}</span> : null}
      </p>
      <p className="text-[13px] text-ink-2">{line}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="secondary" size="sm" onClick={onRestart}>
          <RotateCcw aria-hidden="true" />
          {STR.playground.againCta}
        </Button>
        {next ? (
          <Link
            href={bossHref(next.id)}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            {STR.playground.nextBossCta}
          </Link>
        ) : null}
      </div>
      
      {pgn ? (
        <div className="flex flex-wrap items-center gap-2">
          <AnalyzeButton fen={fight.fen} pgn={pgn} text={STR.playground.fightReviewCta} />
          <GameReviewLink pgn={pgn} />
        </div>
      ) : null}
    </div>
  );
}


function FightActions({ fight }: { fight: PlaygroundFight }) {
  if (fight.phase !== 'fight') return null;

  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3">
      <p className="text-[13px] font-medium text-ink-3">{STR.taskActions.title}</p>
      <Button
        type="button"
        variant="secondary"
        disabled={fight.undoLeft === 0}
        onClick={fight.undo}
      >
        <Undo2 aria-hidden="true" />
        {STR.playground.undoCta}
      </Button>
      <p className="text-[13px] text-ink-2">
        {!fight.boss.undoAllowed
          ? STR.playground.megaNoUndo
          : fight.undone
            ? STR.playground.undoUsed
            : fight.undoLeft > 0
              ? STR.playground.undoHint
              : STR.playground.undoNothing}
      </p>
      {fight.surrenderAsking ? (
        <div className="flex flex-col gap-2">
          <p role="status" className="text-[13px] font-medium text-ink-2">
            {STR.playground.surrenderAsk}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-miss-edge text-miss-text hover:bg-miss-soft hover:text-miss-text"
              onClick={fight.surrender}
            >
              {STR.playground.surrenderConfirm}
            </Button>
            <Button type="button" variant="ghost" onClick={fight.cancelSurrender}>
              {STR.playground.surrenderCancel}
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="border-miss-edge text-miss-text hover:bg-miss-soft hover:text-miss-text"
          onClick={fight.askSurrender}
        >
          <Flag aria-hidden="true" />
          {STR.playground.surrenderCta}
        </Button>
      )}
    </div>
  );
}


function FightBoard({ fight }: { fight: PlaygroundFight }) {
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  const [, navigate] = useLocation();

  
  const history = usePlayedHistory(START_FEN, fight.fen, fight.records);
  
  const frozen = history.viewing || fight.phase !== 'fight';
  
  const exit = {
    label: STR.playground.toLadderCta,
    onExit: () => navigate(PLAYGROUND_HREF),
  };

  return (
    <BoardLayout
      header={<BossHeader boss={fight.boss} />}
      back={<TaskBack exit={exit} />}
      
      turn={fight.phase === 'fight' ? turnOf(fight.fen) : null}
      flip={fight.flip}
      board={
        <InteractiveBoard
          fen={history.fen}
          lastMove={history.lastMove}
          orientation={orientationForSide(fight.side ?? 'w', fight.flip.flipped)}
          squareStyles={frozen ? undefined : fight.input.squareStyles}
          look={look}
          showNotation={prefs.showNotation}
          onPieceDrop={frozen ? undefined : fight.input.makeDrop}
          onSquareClick={frozen ? undefined : fight.input.selectSquare}
          promotion={frozen ? null : fight.input.pendingPromotion}
          onPromotionPick={fight.input.promote}
          onPromotionCancel={fight.input.cancelPromotion}
        />
      }
      panel={
        <>
          
          {fight.phase !== 'choose' ? (
            <>
              <HistoryPanel
                list={{
                  tokens: history.tokens,
                  currentId: history.currentId,
                  onJump: history.jumpTo,
                }}
                nav={{
                  canPrev: history.canPrev,
                  canNext: history.canNext,
                  onStart: history.toStart,
                  onPrev: history.toPrev,
                  onNext: history.toNext,
                  onEnd: history.toEnd,
                }}
              />
              {history.viewing ? (
                <p role="status" className="text-[13px] text-hint-text">
                  {STR.playground.viewingHint}
                </p>
              ) : null}
            </>
          ) : null}
          {fight.phase === 'choose' ? <SideChoice onChoose={fight.chooseSide} /> : null}
          <BossStatus fight={fight} />
          <FightActions fight={fight} />
          <Verdict fight={fight} onRestart={fight.restart} />
        </>
      }
    />
  );
}


export function PlaygroundFightBoard({ boss }: { boss: BossProfile }) {
  const fight = usePlaygroundFight(boss);
  return <FightBoard fight={fight} />;
}
