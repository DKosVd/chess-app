import { Flag, Play, ArrowCounterClockwise, ArrowUUpLeft } from '@phosphor-icons/react';
import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import { GameReviewLink } from '@/features/game-review/components/open-in-game-review';
import { BoardLayout } from '@/features/board/components/board-layout';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { orientationForSide, turnOf, type Side } from '@/features/board/utils/chess-utils';
import { usePlayedHistory } from '@/features/session/hooks/use-played-history';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { TaskBack } from '@/features/task-actions/components/task-back';
import type { TaskExit } from '@/features/task-actions/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { NEUTRAL_TONE_CLASS, VERDICT_REGION_CLASS } from '@/ui/tone';
import { BossPortrait } from './boss-portrait';
import { FightClocks } from './fight-clocks';
import { bossHref, PLAYGROUND_HREF } from '@/features/playground/constants';
import { fightPgnOf } from '@/features/playground/utils/fight-record';
import { eloLabel, nextBossIn, type BossProfile } from '@/features/playground/utils/boss-profile';
import type { FightOutcome, FightReason } from '@/features/playground/utils/outcome';
import {
  searchProblem,
  usePlaygroundFight,
  type PlaygroundFight,
} from '@/features/playground/hooks/use-playground-fight';
import { useBossList } from '@/features/playground/hooks/use-playground-hub';




function BossHeader({ boss }: { boss: BossProfile }) {
  return (
    <div className="flex items-start gap-3">
      <BossPortrait boss={boss} />
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {boss.name}
        </h1>
        <p className="figure text-[13px] text-ink-2">{eloLabel(boss)}</p>
        
        {boss.description ? <p className="text-[13px] text-ink-2">{boss.description}</p> : null}
      </div>
    </div>
  );
}


function FightIntro({
  boss,
  needsSideChoice,
  onStart,
}: {
  boss: BossProfile;
  needsSideChoice: boolean;
  onStart: (picked?: Side) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="text-[15px] font-semibold text-ink">{STR.playground.startTitle}</p>
        
        <p className="text-[13px] text-ink-2">
          {needsSideChoice
            ? STR.playground.bossPlaysAny
            : boss.side === 'WHITE'
              ? STR.playground.bossPlaysWhite
              : STR.playground.bossPlaysBlack}
        </p>
      </div>
      {needsSideChoice ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" onClick={() => onStart('w')}>
            <Play aria-hidden="true" />
            {STR.playground.playWhiteCta}
          </Button>
          <Button type="button" variant="secondary" onClick={() => onStart('b')}>
            {STR.playground.playBlackCta}
          </Button>
        </div>
      ) : (
        <Button type="button" className="self-start" onClick={() => onStart()}>
          <Play aria-hidden="true" />
          {STR.playground.startCta}
        </Button>
      )}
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
    time: STR.playground.reasonTime,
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


function NextBossLink({ boss }: { boss: BossProfile }) {
  const { bosses } = useBossList();
  const next = nextBossIn(bosses, boss);
  if (!next) return null;

  return (
    <Link
      href={bossHref(next.id)}
      className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
    >
      {STR.playground.nextBossCta}
    </Link>
  );
}


function Verdict({
  fight,
  onRestart,
  showNextBoss = true,
  winActions,
}: {
  fight: PlaygroundFight;
  onRestart: () => void;
  
  showNextBoss?: boolean;
  
  winActions?: ReactNode;
}) {
  if (!fight.outcome) return null;

  const { headline, reason } = verdictText(fight.outcome);
  
  const line =
    fight.outcome.kind === 'win'
      ? STR.playground.replies.resign
      : fight.outcome.kind === 'loss'
        ? STR.playground.replies.victory
        : STR.playground.replies.draw;
  
  const pgn = fightPgnOf(fight.boss.fen, fight.sans);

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
          <ArrowCounterClockwise aria-hidden="true" />
          {STR.playground.againCta}
        </Button>
        {fight.outcome.kind === 'win' && showNextBoss ? <NextBossLink boss={fight.boss} /> : null}
        {winActions}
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
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          disabled={fight.undoLeft === 0}
          onClick={fight.undo}
        >
          <ArrowUUpLeft aria-hidden="true" />
          {STR.playground.undoCta}
        </Button>
        {fight.surrenderAsking ? (
          <>
            <Button
              type="button"
              variant="destructive"
              className="flex-1"
              onClick={fight.surrender}
            >
              {STR.playground.surrenderConfirm}
            </Button>
            <Button type="button" variant="ghost" onClick={fight.cancelSurrender}>
              {STR.playground.surrenderCancel}
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="destructive"
            className="flex-1"
            onClick={fight.askSurrender}
          >
            <Flag aria-hidden="true" />
            {STR.playground.surrenderCta}
          </Button>
        )}
      </div>
      {fight.surrenderAsking ? (
        <p role="status" className="text-[13px] font-medium text-ink-2">
          {STR.playground.surrenderAsk}
        </p>
      ) : (
        <p className="text-[13px] text-ink-2">
          {!fight.boss.undoAllowed
            ? STR.playground.megaNoUndo
            : fight.undone
              ? STR.playground.undoUsed
              : fight.undoLeft > 0
                ? STR.playground.undoHint
                : STR.playground.undoNothing}
        </p>
      )}
    </div>
  );
}


function FightBoard({
  fight,
  exit: customExit,
  header,
  showNextBoss,
  winActions,
}: {
  fight: PlaygroundFight;
  
  exit?: TaskExit;
  
  header?: ReactNode;
  showNextBoss?: boolean;
  winActions?: ReactNode;
}) {
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  const [, navigate] = useLocation();

  
  const history = usePlayedHistory(fight.boss.fen, fight.fen, fight.records);
  
  const frozen = history.viewing || fight.phase !== 'fight';
  
  const exit = customExit ?? {
    label: STR.playground.toLadderCta,
    onExit: () => navigate(PLAYGROUND_HREF),
  };

  return (
    <BoardLayout
      header={
        <div className="flex flex-col gap-3">
          {header}
          <BossHeader boss={fight.boss} />
          
          {fight.clock.control ? (
            <FightClocks
              control={fight.clock.control}
              left={fight.clock.left}
              runningSide={fight.clock.runningSide}
              playerSide={fight.side}
            />
          ) : null}
        </div>
      }
      back={<TaskBack exit={exit} />}
      
      turn={fight.phase === 'fight' ? turnOf(fight.fen) : null}
      
      turnSpace
      flip={fight.flip}
      
      listView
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
          {' '}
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
          {fight.phase === 'choose' ? (
            <FightIntro
              boss={fight.boss}
              needsSideChoice={fight.needsSideChoice}
              onStart={fight.start}
            />
          ) : null}
          <BossStatus fight={fight} />
          <FightActions fight={fight} />
          <Verdict
            fight={fight}
            onRestart={fight.restart}
            showNextBoss={showNextBoss}
            winActions={winActions}
          />
        </>
      }
    />
  );
}


export function PlaygroundFightBoard({
  boss,
  exit,
  header,
  showNextBoss,
  winActions,
  onOutcome,
}: {
  boss: BossProfile;
  exit?: TaskExit;
  header?: ReactNode;
  showNextBoss?: boolean;
  winActions?: ReactNode;
  
  onOutcome?: (outcome: FightOutcome) => void;
}) {
  const fight = usePlaygroundFight(boss);

  useEffect(() => {
    if (fight.outcome) onOutcome?.(fight.outcome);
  }, [fight.outcome, onOutcome]);

  return (
    <FightBoard
      fight={fight}
      exit={exit}
      header={header}
      showNextBoss={showNextBoss}
      winActions={winActions}
    />
  );
}
