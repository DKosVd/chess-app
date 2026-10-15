import { Chess } from 'chess.js';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Side } from '@/features/board/utils/chess-utils';
import { FIGHT_KEY, FIGHT_MAX_PLIES } from '@/features/playground/constants';




export interface FightSnapshot {
  
  bossId: string;
  
  fen: string;
  
  side: Side;
  
  moves: string[];
  
  undone: boolean;
}


const BOSS_ID_MAX_LENGTH = 64;


const FEN_MAX_LENGTH = 128;


function sanitizeBossId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const id = raw.trim();
  return id.length > 0 && id.length <= BOSS_ID_MAX_LENGTH ? id : null;
}


function sanitizeFen(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > FEN_MAX_LENGTH) return null;
  try {
    return new Chess(raw).fen();
  } catch {
    return null;
  }
}


export function sanitizeFight(raw: unknown): FightSnapshot | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const value = raw as Partial<FightSnapshot>;
  const bossId = sanitizeBossId(value.bossId);
  const fen = sanitizeFen(value.fen);
  if (bossId === null || fen === null) return null;
  if (value.side !== 'w' && value.side !== 'b') return null;
  const moves = Array.isArray(value.moves)
    ? value.moves
        .filter((move): move is string => typeof move === 'string')
        .slice(0, FIGHT_MAX_PLIES)
    : [];
  return { bossId, fen, side: value.side, moves, undone: value.undone === true };
}


function storage(): Storage | null {
  return typeof localStorage === 'undefined' ? null : localStorage;
}


export function readStoredFight(): FightSnapshot | null {
  const raw = storage()?.getItem(FIGHT_KEY) ?? null;
  if (raw === null) return null;
  try {
    return sanitizeFight(JSON.parse(raw));
  } catch {
    
    return null;
  }
}


export function writeStoredFight(fight: FightSnapshot | null): void {
  const store = storage();
  if (!store) return;
  try {
    if (fight === null) store.removeItem(FIGHT_KEY);
    else store.setItem(FIGHT_KEY, JSON.stringify(fight));
  } catch {
    
  }
}

interface FightState {
  
  fight: FightSnapshot | null;
  
  setFight: (fight: FightSnapshot | null) => void;
}


export const useFightStore = create<FightState>()(
  devtools(
    (set) => ({
      fight: readStoredFight(),
      setFight: (fight) =>
        set(() => {
          writeStoredFight(fight);
          return { fight };
        }),
    }),
    { name: 'playground-fight', enabled: import.meta.env.DEV },
  ),
);


export function useUnfinishedFight() {
  const fight = useFightStore((state) => state.fight);
  const setFight = useFightStore((state) => state.setFight);

  return { fight, setFight };
}
