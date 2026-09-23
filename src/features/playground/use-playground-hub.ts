import { useCallback } from 'react';
import { STR } from '@/ui/strings';
import { BOSSES, type BossProfile } from './boss-profile';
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

  
  const entries: BossEntry[] = BOSSES.map((boss) => ({
    boss,
    taunt: STR.playground.bosses[boss.id].challenge,
    href: bossHref(boss.id),
  }));

  const fightBoss = fight
    ? (BOSSES.find((candidate) => candidate.id === fight.bossId) ?? null)
    : null;

  const dropFight = useCallback(() => setFight(null), [setFight]);

  return { entries, fight, fightBoss, dropFight };
}
