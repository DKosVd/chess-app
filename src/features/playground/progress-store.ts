import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Side } from '@/features/board/chess-utils';
import { BOSS_IDS, BOSSES, type BossId } from './boss-profile';
import { FIGHT_MAX_PLIES, PLAYGROUND_KEY } from './constants';
import type { FightOutcome } from './outcome';




export interface BossRecord {
  wins: number;
  losses: number;
  draws: number;
  
  undoneWin: boolean;
  
  defeatedAt: string | null;
}


export interface FightSnapshot {
  bossId: BossId;
  
  side: Side;
  
  moves: string[];
  
  undone: boolean;
}


export interface PlaygroundProgress {
  records: Partial<Record<BossId, BossRecord>>;
  fight: FightSnapshot | null;
}


export function emptyRecord(): BossRecord {
  return { wins: 0, losses: 0, draws: 0, undoneWin: false, defeatedAt: null };
}


export function emptyProgress(): PlaygroundProgress {
  return { records: {}, fight: null };
}


function sanitizeCount(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return 0;
  return Math.min(Math.floor(raw), 9_999);
}


function sanitizeBossId(raw: unknown): BossId | null {
  return typeof raw === 'string' && (BOSS_IDS as readonly string[]).includes(raw)
    ? (raw as BossId)
    : null;
}


function sanitizeDate(raw: unknown): string | null {
  return typeof raw === 'string' && raw.length > 0 && raw.length <= 40 ? raw : null;
}


function sanitizeRecord(raw: unknown): BossRecord {
  const value = typeof raw === 'object' && raw !== null ? (raw as Partial<BossRecord>) : {};
  return {
    wins: sanitizeCount(value.wins),
    losses: sanitizeCount(value.losses),
    draws: sanitizeCount(value.draws),
    undoneWin: value.undoneWin === true,
    defeatedAt: sanitizeDate(value.defeatedAt),
  };
}


function sanitizeFight(raw: unknown): FightSnapshot | null {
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


export function sanitizeProgress(raw: unknown): PlaygroundProgress {
  const value = typeof raw === 'object' && raw !== null ? (raw as Partial<PlaygroundProgress>) : {};
  const records: Partial<Record<BossId, BossRecord>> = {};
  const source =
    typeof value.records === 'object' && value.records !== null
      ? (value.records as Record<string, unknown>)
      : {};
  for (const [key, record] of Object.entries(source)) {
    const bossId = sanitizeBossId(key);
    if (bossId === null) continue;
    const sanitized = sanitizeRecord(record);
    
    if (sanitized.wins + sanitized.losses + sanitized.draws > 0 || sanitized.defeatedAt !== null) {
      records[bossId] = sanitized;
    }
  }
  return { records, fight: sanitizeFight(value.fight) };
}


export function recordOf(progress: PlaygroundProgress, bossId: BossId): BossRecord {
  return progress.records[bossId] ?? emptyRecord();
}


export function isDefeated(progress: PlaygroundProgress, bossId: BossId): boolean {
  return recordOf(progress, bossId).wins > 0;
}


export function defeatedCount(progress: PlaygroundProgress): number {
  let count = 0;
  for (const boss of BOSSES) {
    if (!isDefeated(progress, boss.id)) break;
    count += 1;
  }
  return count;
}


export function isUnlocked(progress: PlaygroundProgress, order: number): boolean {
  return order <= defeatedCount(progress);
}


export function isLadderComplete(progress: PlaygroundProgress): boolean {
  return defeatedCount(progress) === BOSSES.length;
}


function storage(): Storage | null {
  return typeof localStorage === 'undefined' ? null : localStorage;
}


export function readStoredProgress(): PlaygroundProgress {
  const raw = storage()?.getItem(PLAYGROUND_KEY) ?? null;
  if (raw === null) return emptyProgress();
  try {
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    
    return emptyProgress();
  }
}


export function writeStoredProgress(progress: PlaygroundProgress): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(PLAYGROUND_KEY, JSON.stringify(progress));
  } catch {
    
  }
}


export function nextRecord(
  previous: BossRecord,
  outcome: FightOutcome,
  undone: boolean,
  at: string,
): BossRecord {
  return {
    wins: previous.wins + (outcome.kind === 'win' ? 1 : 0),
    losses: previous.losses + (outcome.kind === 'loss' ? 1 : 0),
    
    draws: previous.draws + (outcome.kind === 'draw' ? 1 : 0),
    undoneWin: previous.undoneWin || (outcome.kind === 'win' && undone),
    defeatedAt: previous.defeatedAt ?? (outcome.kind === 'win' ? at : null),
  };
}

interface PlaygroundState {
  progress: PlaygroundProgress;
  
  recordFight: (bossId: BossId, outcome: FightOutcome, undone: boolean, at: string) => void;
  
  setFight: (fight: FightSnapshot | null) => void;
  
  reset: () => void;
}


export const usePlaygroundStore = create<PlaygroundState>()(
  devtools(
    (set) => ({
      progress: readStoredProgress(),
      recordFight: (bossId, outcome, undone, at) =>
        set((state) => {
          const next: PlaygroundProgress = {
            records: {
              ...state.progress.records,
              [bossId]: nextRecord(recordOf(state.progress, bossId), outcome, undone, at),
            },
            fight: null,
          };
          writeStoredProgress(next);
          return { progress: next };
        }),
      setFight: (fight) =>
        set((state) => {
          const next: PlaygroundProgress = { ...state.progress, fight };
          writeStoredProgress(next);
          return { progress: next };
        }),
      reset: () =>
        set(() => {
          const next = emptyProgress();
          writeStoredProgress(next);
          return { progress: next };
        }),
    }),
    { name: 'playground', enabled: import.meta.env.DEV },
  ),
);


export function usePlaygroundProgress() {
  const progress = usePlaygroundStore((state) => state.progress);
  const recordFight = usePlaygroundStore((state) => state.recordFight);
  const setFight = usePlaygroundStore((state) => state.setFight);
  const reset = usePlaygroundStore((state) => state.reset);

  return { progress, recordFight, setFight, reset };
}
