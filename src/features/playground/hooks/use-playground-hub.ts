import { useCallback } from 'react';
import { STR } from '@/ui/strings';
import {
  BOSSES,
  bossTiers,
  type BossProfile,
  type BossTierKey,
} from '@/features/playground/utils/boss-profile';
import { bossHref } from '@/features/playground/constants';
import { useUnfinishedFight } from './fight-store';




export interface BossEntry {
  boss: BossProfile;
  
  taunt: string;
  href: string;
}


export interface BossTierView {
  key: BossTierKey;
  
  title: string;
  entries: BossEntry[];
}


export const TIER_VIEWS: BossTierView[] = bossTiers().map((tier) => ({
  key: tier.key,
  title: STR.playground.tiers[tier.key],
  entries: tier.bosses.map((boss) => ({
    boss,
    taunt: STR.playground.bosses[boss.id].challenge,
    href: bossHref(boss.id),
  })),
}));


export interface ResumeFightView {
  
  bossName: string;
  
  moves: number;
  href: string;
  drop: () => void;
}


export function useResumeFight(): ResumeFightView | null {
  const { fight, setFight } = useUnfinishedFight();
  const drop = useCallback(() => setFight(null), [setFight]);

  const fightBoss = fight
    ? (BOSSES.find((candidate) => candidate.id === fight.bossId) ?? null)
    : null;

  if (!fight || !fightBoss) return null;

  return {
    bossName: STR.playground.bosses[fightBoss.id].name,
    
    moves: Math.ceil(fight.moves.length / 2),
    href: bossHref(fightBoss.id),
    drop,
  };
}
