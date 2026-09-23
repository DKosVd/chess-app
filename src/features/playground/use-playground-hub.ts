import { useCallback, useMemo } from 'react';
import { STR } from '@/ui/strings';
import { BOSSES, isMegaBoss, type BossProfile } from './boss-profile';
import { bossHref } from './constants';
import { useUnfinishedFight, type FightSnapshot } from './fight-store';




export interface BossEntry {
  boss: BossProfile;
  
  taunt: string;
  href: string;
}

export interface PlaygroundHub {
  entries: BossEntry[];
  
  fight: FightSnapshot | null;
  
  fightBoss: BossProfile | null;
  
  dropFight: () => void;
}

export function usePlaygroundHub(): PlaygroundHub {
  const { fight, setFight } = useUnfinishedFight();

  
  const entries = useMemo<BossEntry[]>(
    () =>
      BOSSES.map((boss) => ({
        boss,
        taunt: STR.playground.bosses[boss.id].challenge,
        href: bossHref(boss.id),
      })),
    [],
  );

  const fightBoss = useMemo(
    () => (fight ? (BOSSES.find((candidate) => candidate.id === fight.bossId) ?? null) : null),
    [fight],
  );

  const dropFight = useCallback(() => setFight(null), [setFight]);

  return { entries, fight, fightBoss, dropFight };
}


export function eloLabel(boss: BossProfile): string {
  return isMegaBoss(boss) ? STR.playground.megaElo : `${STR.playground.eloPrefix}${boss.elo}`;
}
