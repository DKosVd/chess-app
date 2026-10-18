import { useCallback, useEffect, useRef, useState } from 'react';
import type { Side } from '@/features/board/utils/chess-utils';
import { baseClockMs, incrementMs, type TimeControl } from '@/features/playground/utils/clock';
import { FIGHT_CLOCK_TICK_MS } from '@/features/playground/constants';


export interface FightLeft {
  w: number;
  b: number;
}

export interface FightClock {
  
  control: TimeControl | null;
  left: FightLeft;
  
  runningSide: Side | null;
  
  addIncrement: (mover: Side) => void;
  
  reset: () => void;
}


export function useFightClock({
  control,
  turn,
  running,
  onFlag,
}: {
  
  control: TimeControl | null;
  
  turn: Side;
  
  running: boolean;
  
  onFlag: (loser: Side) => void;
}): FightClock {
  const startRef = useRef<FightLeft | null>(null);
  if (startRef.current === null && control) {
    const base = baseClockMs(control);
    startRef.current = { w: base, b: base };
  }
  
  const leftRef = useRef<FightLeft>(startRef.current ?? { w: 0, b: 0 });
  const [left, setLeft] = useState<FightLeft>(leftRef.current);
  
  const sideRef = useRef<Side>(turn);
  sideRef.current = turn;
  
  const flaggedRef = useRef(false);
  const onFlagRef = useRef(onFlag);
  onFlagRef.current = onFlag;

  useEffect(() => {
    if (!control || !running) return;
    let last = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const spent = now - last;
      last = now;
      const side = sideRef.current;
      const next: FightLeft = {
        ...leftRef.current,
        [side]: Math.max(0, leftRef.current[side] - spent),
      };
      leftRef.current = next;
      setLeft(next);
      if (next[side] === 0 && !flaggedRef.current) {
        flaggedRef.current = true;
        onFlagRef.current(side);
      }
    }, FIGHT_CLOCK_TICK_MS);
    return () => window.clearInterval(timer);
  }, [control, running]);

  const addIncrement = useCallback(
    (mover: Side) => {
      if (!control) return;
      const next: FightLeft = {
        ...leftRef.current,
        [mover]: leftRef.current[mover] + incrementMs(control),
      };
      leftRef.current = next;
      setLeft(next);
    },
    [control],
  );

  const reset = useCallback(() => {
    if (!control) return;
    const base = baseClockMs(control);
    const fresh: FightLeft = { w: base, b: base };
    leftRef.current = fresh;
    flaggedRef.current = false;
    setLeft(fresh);
  }, [control]);

  return {
    control,
    left,
    runningSide: control && running ? turn : null,
    addIncrement,
    reset,
  };
}
