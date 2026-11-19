import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BOARD_ANIMATION_MS } from '@/features/board/constants';
import type { Side } from '@/features/board/utils/chess-utils';
import { useBoardFlip, type BoardFlipState } from '@/features/board/hooks/use-board-flip';
import { useBoardInput, type BoardInput } from '@/features/board/hooks/use-board-input';
import { useOutcomeSound } from '@/features/board/hooks/use-outcome-sound';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import type { MoveRecord } from '@/features/session/utils/position-solver';
import type { BossProfile } from '@/features/playground/utils/boss-profile';
import { thinkDelayMs } from '@/features/playground/utils/boss-move';
import { BOSS_THINK_MIN_MS, UNDO_LIMIT } from '@/features/playground/constants';
import {
  moveUciOf,
  resumeFightFor,
  snapshotOf,
  uciLineOf,
} from '@/features/playground/utils/fight-record';
import { useFightStore } from './fight-store';
import { outcomeOfLine, type FightOutcome } from '@/features/playground/utils/outcome';
import { useBossSearch, type BossSearch } from './use-boss-search';
import { useFightClock, type FightClock } from './use-fight-clock';
import { parseTimeControl } from '@/features/playground/utils/clock';



export type FightPhase = 'choose' | 'fight' | 'over';

export interface PlaygroundFight {
  boss: BossProfile;
  phase: FightPhase;
  
  side: Side | null;
  fen: string;
  turn: Side;
  
  outcome: FightOutcome | null;
  
  sans: string[];
  
  records: MoveRecord[];
  search: BossSearch;
  
  input: BoardInput;
  
  flip: BoardFlipState;
  
  undoLeft: number;
  
  undone: boolean;
  
  surrenderAsking: boolean;
  
  clock: FightClock;
  
  needsSideChoice: boolean;
  
  start: (picked?: Side) => void;
  undo: () => void;
  askSurrender: () => void;
  cancelSurrender: () => void;
  surrender: () => void;
  
  restart: () => void;
}


export type BossSearchProblem = 'unsupported' | 'error' | 'no-move';

export function searchProblem(search: BossSearch): BossSearchProblem | null {
  if (search.status === 'unsupported') return 'unsupported';
  if (search.status === 'error') return 'error';
  if (search.status === 'ready' && search.move === null) return 'no-move';
  return null;
}

export function usePlaygroundFight(boss: BossProfile): PlaygroundFight {
  
  const botFen = boss.fen;
  
  const needsSideChoice = boss.side === 'ANY';

  
  const setFight = useFightStore((state) => state.setFight);

  
  const [initial] = useState(() => {
    const resume = resumeFightFor(useFightStore.getState().fight, boss.id);
    return resume;
  });

  const [side, setSide] = useState<Side | null>(initial.side);
  const [outcome, setOutcome] = useState<FightOutcome | null>(null);
  const [undone, setUndone] = useState(initial.undone);
  const [surrenderAsking, setSurrenderAsking] = useState(false);
  const startFen = initial.fen ?? botFen;
  const game = useChessGame(startFen, initial.moves);
  const flip = useBoardFlip();
  const playOutcome = useOutcomeSound();

  
  const undoneRef = useRef(initial.undone);
  
  const finishedRef = useRef(false);
  
  const searchStartedRef = useRef(0);

  const phase: FightPhase = outcome ? 'over' : side === null ? 'choose' : 'fight';
  const bossTurn = phase === 'fight' && game.turn !== side;
  const search = useBossSearch({ fen: game.fen, boss, enabled: bossTurn });

  
  const finish = useCallback(
    (result: FightOutcome) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setOutcome(result);
      
      setFight(null);
      
      if (result.kind === 'win' || result.kind === 'loss') playOutcome(result.kind);
    },
    [playOutcome, setFight],
  );

  
  const persist = useCallback(() => {
    if (finishedRef.current || side === null) return;
    const sans = game.currentSans();
    
    
    
    if (sans.length === 0 && !undoneRef.current) return;
    setFight(snapshotOf(boss.id, startFen, side, uciLineOf(startFen, sans), undoneRef.current));
  }, [boss.id, game, setFight, side]);

  
  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (finishedRef.current || side === null || game.turn !== side) return false;
      const move = game.play(`${from}${to}${promotion ?? ''}`);
      if (!move) return false;
      const live = outcomeOfLine(startFen, game.currentSans(), side);
      if (live) {
        finish(live);
        return true;
      }
      persist();
      return true;
    },
    [finish, game, persist, side],
  );

  const input = useBoardInput({ fen: game.fen, onMove: makeMove });

  
  const control = useMemo(() => parseTimeControl(boss.timeControl), [boss.timeControl]);
  const clock = useFightClock({
    control,
    turn: game.turn,
    running: phase === 'fight',
    onFlag: (loser) => finish({ kind: loser === side ? 'loss' : 'win', reason: 'time' }),
  });

  
  const pliesRef = useRef(game.moveHistory.length);
  useEffect(() => {
    const plies = game.moveHistory.length;
    if (plies > pliesRef.current) {
      const mover = game.moveHistory[plies - 1]?.color;
      if (mover) clock.addIncrement(mover);
    }
    pliesRef.current = plies;
  }, [clock, game.moveHistory]);

  
  useEffect(() => {
    if (bossTurn && search.status === 'searching') searchStartedRef.current = Date.now();
  }, [bossTurn, search.status]);

  
  useEffect(() => {
    if (!bossTurn || search.status !== 'ready' || search.move === null) return;
    const uci = search.move;
    const timer = window.setTimeout(
      () => {
        
        if (finishedRef.current) return;
        game.playSequence([uci], BOARD_ANIMATION_MS, () => {
          if (finishedRef.current) return;
          const live = outcomeOfLine(startFen, game.currentSans(), side ?? 'w');
          if (live) {
            finish(live);
            return;
          }
          
          persist();
        });
      },
      thinkDelayMs(Date.now() - searchStartedRef.current, BOSS_THINK_MIN_MS),
    );
    return () => window.clearTimeout(timer);
  }, [bossTurn, finish, game, persist, search.move, search.score, search.status, side]);

  
  const myPlies = useMemo(
    () => (side === null ? 0 : game.moveHistory.filter((move) => move.color === side).length),
    [game.moveHistory, side],
  );

  
  const undo = useCallback(() => {
    if (!boss.undoAllowed || undoneRef.current || phase !== 'fight' || side === null) return;
    const plies = game.moveHistory.length;
    
    if (myPlies === 0 || plies === 0) return;
    game.cancelSequence();
    const back = Math.min(plies, game.turn === side ? 2 : 1);
    for (let index = 0; index < back; index += 1) game.revert();
    undoneRef.current = true;
    setUndone(true);
    persist();
  }, [boss.undoAllowed, game, myPlies, persist, phase, side]);

  
  const askSurrender = useCallback(() => setSurrenderAsking(true), []);
  const cancelSurrender = useCallback(() => setSurrenderAsking(false), []);

  
  const surrender = useCallback(() => {
    if (phase !== 'fight') return;
    setSurrenderAsking(false);
    finish({ kind: 'loss', reason: 'resign' });
  }, [finish, phase]);

  
  const restart = useCallback(() => {
    game.cancelSequence();
    setFight(null);
    finishedRef.current = false;
    undoneRef.current = false;
    searchStartedRef.current = 0;
    setUndone(false);
    setOutcome(null);
    setSurrenderAsking(false);
    setSide(null);
    
    clock.reset();
    game.setPosition(startFen);
  }, [clock, game, setFight, startFen]);

  const start = useCallback(
    (picked?: Side) => {
      
      if (boss.side !== 'ANY') {
        setSide(boss.side === 'WHITE' ? 'b' : 'w');
        return;
      }
      
      setSide(picked ?? null);
    },
    [boss.side],
  );

  
  const records = useMemo<MoveRecord[]>(
    () =>
      game.moveHistory.map((move) => ({
        san: move.san,
        color: move.color,
        uci: moveUciOf(move),
      })),
    [game.moveHistory],
  );

  return {
    boss,
    phase,
    side,
    fen: game.fen,
    turn: game.turn,
    outcome,
    sans: game.sanHistory,
    records,
    search,
    input,
    flip,
    undoLeft: boss.undoAllowed && !undone && phase === 'fight' && myPlies > 0 ? UNDO_LIMIT : 0,
    undone,
    surrenderAsking,
    clock,
    needsSideChoice,
    start,
    undo,
    askSurrender,
    cancelSurrender,
    surrender,
    restart,
  };
}
