import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Side } from '@/features/board/utils/chess-utils';
import { BOSS_IDS, type BossId } from '@/features/playground/utils/boss-profile';
import { FIGHT_KEY, FIGHT_MAX_PLIES } from '@/features/playground/constants';




export interface FightSnapshot {
  bossId: BossId;
  
  side: Side;
  
  moves: string[];
  
  undone: boolean;
}


function sanitizeBossId(raw: unknown): BossId | null {
  return typeof raw === 'string' && (BOSS_IDS as readonly string[]).includes(raw)
    ? (raw as BossId)
    : null;
}


export function sanitizeFight(raw: unknown): FightSnapshot | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const value = raw as Partial<FightSnapshot>;
  const bossId = sanitizeBossId(value.bossId);
  if (bossId === null) return null;
  if (value.side !== 'w' && value.side !== 'b') return null;
  const moves = Array.isArray(value.moves)
    ? value.moves
        .filter((move): move is string => typeof move === 'string')
        .slice(0, FIGHT_MAX_PLIES)
    : [];
  return { bossId, side: value.side, moves, undone: value.undone === true };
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
