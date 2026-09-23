import { useCallback, useMemo, useState } from 'react';
import { STR } from '@/ui/strings';
import { BOSSES, isMegaBoss, type BossProfile } from './boss-profile';
import { bossHref } from './constants';
import {
  defeatedCount,
  isDefeated,
  isLadderComplete,
  isUnlocked,
  recordOf,
  usePlaygroundProgress,
  type BossRecord,
  type FightSnapshot,
} from './progress-store';




export interface LadderEntry {
  boss: BossProfile;
  
  unlocked: boolean;
  defeated: boolean;
  record: BossRecord;
  
  taunt: string;
  status: string;
  
  href: string | null;
}

export interface PlaygroundHub {
  entries: LadderEntry[];
  
  defeated: number;
  total: number;
  
  complete: boolean;
  
  fight: FightSnapshot | null;
  
  fightBoss: BossProfile | null;
  
  resetting: boolean;
  askReset: () => void;
  cancelReset: () => void;
  confirmReset: () => void;
  
  dropFight: () => void;
}


function tauntOf(boss: BossProfile, unlocked: boolean): string {
  const texts = STR.playground.bosses[boss.id];
  return unlocked ? texts.challenge : STR.playground.hiddenTaunt;
}


export function bossStatus(entry: { unlocked: boolean; defeated: boolean }): string {
  if (entry.defeated) return STR.playground.statusDefeated;
  return entry.unlocked ? STR.playground.statusOpen : STR.playground.statusLocked;
}

export function usePlaygroundHub(): PlaygroundHub {
  const { progress, setFight, reset } = usePlaygroundProgress();
  const [resetting, setResetting] = useState(false);

  
  const entries = useMemo<LadderEntry[]>(
    () =>
      BOSSES.map((boss) => {
        const unlocked = isUnlocked(progress, boss.order);
        const defeated = isDefeated(progress, boss.id);
        return {
          boss,
          unlocked,
          defeated,
          record: recordOf(progress, boss.id),
          taunt: tauntOf(boss, unlocked),
          status: bossStatus({ unlocked, defeated }),
          href: unlocked ? bossHref(boss.id) : null,
        };
      }),
    [progress],
  );

  const defeated = defeatedCount(progress);
  const fightBoss = useMemo(
    () => (progress.fight ? (BOSSES.find((b) => b.id === progress.fight!.bossId) ?? null) : null),
    [progress.fight],
  );

  const askReset = useCallback(() => setResetting(true), []);
  const cancelReset = useCallback(() => setResetting(false), []);
  const confirmReset = useCallback(() => {
    reset();
    setResetting(false);
  }, [reset]);
  const dropFight = useCallback(() => setFight(null), [setFight]);

  return {
    entries,
    defeated,
    total: BOSSES.length,
    complete: isLadderComplete(progress),
    fight: progress.fight,
    fightBoss,
    resetting,
    askReset,
    cancelReset,
    confirmReset,
    dropFight,
  };
}


export function eloLabel(boss: BossProfile): string {
  return isMegaBoss(boss) ? STR.playground.megaElo : `${STR.playground.eloPrefix}${boss.elo}`;
}
