import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BOARD_ANIMATION_MS } from '@/features/board/constants';
import type { Side } from '@/features/board/chess-utils';
import { useBoardFlip, type BoardFlipState } from '@/features/board/use-board-flip';
import { useBoardInput, type BoardInput } from '@/features/board/use-board-input';
import { useChessGame } from '@/features/board/use-chess-game';
import type { MoveRecord } from '@/features/session/position-solver';
import type { BossProfile } from './boss-profile';
import { bossResigns, thinkDelayMs } from './boss-move';
import { BOSS_THINK_MIN_MS, START_FEN, UNDO_LIMIT } from './constants';
import { moveUciOf, resumeFightFor, snapshotOf, uciLineOf } from './fight-record';
import { useFightStore } from './fight-store';
import { outcomeOfLine, resignOutcome, type FightOutcome } from './outcome';
import { useBossSearch, type BossSearch } from './use-boss-search';



export type FightPhase = 'choose' | 'fight' | 'over';


export type SideChoice = Side | 'random';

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
  chooseSide: (choice: SideChoice) => void;
  undo: () => void;
  askSurrender: () => void;
  cancelSurrender: () => void;
  surrender: () => void;
  
  restart: () => void;
}


function randomSide(): Side {
  return Math.random() < 0.5 ? 'w' : 'b';
}


export type BossSearchProblem = 'unsupported' | 'error' | 'no-move';

export function searchProblem(search: BossSearch): BossSearchProblem | null {
  if (search.status === 'unsupported') return 'unsupported';
  if (search.status === 'error') return 'error';
  if (search.status === 'ready' && search.move === null) return 'no-move';
  return null;
}

export function usePlaygroundFight(boss: BossProfile): PlaygroundFight {
  
  const setFight = useFightStore((state) => state.setFight);

  
  const [initial] = useState(() => {
    const resume = resumeFightFor(useFightStore.getState().fight, boss.id);
    return resume;
  });

  const [side, setSide] = useState<Side | null>(initial.side);
  const [outcome, setOutcome] = useState<FightOutcome | null>(null);
  const [undone, setUndone] = useState(initial.undone);
  const [surrenderAsking, setSurrenderAsking] = useState(false);
  const game = useChessGame(START_FEN, initial.moves);
  const flip = useBoardFlip();

  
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
    },
    [setFight],
  );

  
  const persist = useCallback(() => {
    if (finishedRef.current || side === null) return;
    const sans = game.currentSans();
    
    
    
    if (sans.length === 0 && !undoneRef.current) return;
    setFight(snapshotOf(boss.id, side, uciLineOf(START_FEN, sans), undoneRef.current));
  }, [boss.id, game, setFight, side]);

  
  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (finishedRef.current || side === null || game.turn !== side) return false;
      const move = game.play(`${from}${to}${promotion ?? ''}`);
      if (!move) return false;
      const live = outcomeOfLine(START_FEN, game.currentSans(), side);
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

  
  useEffect(() => {
    if (bossTurn && search.status === 'searching') searchStartedRef.current = Date.now();
  }, [bossTurn, search.status]);

  
  useEffect(() => {
    if (!bossTurn || search.status !== 'ready' || search.move === null) return;
    const uci = search.move;
    const evaluate = search.score;
    const timer = window.setTimeout(
      () => {
        
        if (finishedRef.current) return;
        game.playSequence([uci], BOARD_ANIMATION_MS, () => {
          if (finishedRef.current) return;
          const live = outcomeOfLine(START_FEN, game.currentSans(), side ?? 'w');
          if (live) {
            finish(live);
            return;
          }
          
          if (bossResigns(evaluate)) {
            finish(resignOutcome());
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
    game.setPosition(START_FEN);
  }, [game, setFight]);

  const chooseSide = useCallback((choice: SideChoice) => {
    setSide(choice === 'random' ? randomSide() : choice);
  }, []);

  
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
    chooseSide,
    undo,
    askSurrender,
    cancelSurrender,
    surrender,
    restart,
  };
}
