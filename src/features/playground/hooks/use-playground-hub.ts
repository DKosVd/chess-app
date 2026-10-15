import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { STR } from '@/ui/strings';
import { botsQueryOptions } from '@/features/playground/api/queries';
import { bossHref } from '@/features/playground/constants';
import {
  bossesOfBots,
  bossTiersOf,
  type BossProfile,
  type BossTier,
  type BossTierKey,
} from '@/features/playground/utils/boss-profile';
import { useUnfinishedFight } from './fight-store';




export interface BossEntry {
  boss: BossProfile;
  
  taunt: string | null;
  href: string;
}


export interface BossTierView {
  key: BossTierKey;
  
  title: string;
  entries: BossEntry[];
}


function tierViewsOf(tiers: BossTier[]): BossTierView[] {
  return tiers.map((tier) => ({
    key: tier.key,
    title: STR.playground.tiers[tier.key],
    entries: tier.bosses.map((boss) => ({
      boss,
      taunt: boss.description,
      href: bossHref(boss.id),
    })),
  }));
}


export function useBossList(): {
  bosses: BossProfile[];
  loading: boolean;
  error: boolean;
  refresh: () => void;
} {
  const query = useQuery(botsQueryOptions());
  const { refetch } = query;
  const bosses = useMemo(() => bossesOfBots(query.data ?? []), [query.data]);
  
  
  
  const refresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  return { bosses, loading: query.isPending, error: query.isError, refresh };
}


export function useBossRoster(): {
  tiers: BossTierView[];
  bosses: BossProfile[];
  loading: boolean;
  error: boolean;
  retry: () => void;
} {
  const list = useBossList();
  const tiers = useMemo(() => tierViewsOf(bossTiersOf(list.bosses)), [list.bosses]);

  return {
    tiers,
    bosses: list.bosses,
    loading: list.loading,
    error: list.error,
    retry: list.refresh,
  };
}


export interface ResumeFightView {
  
  bossName: string;
  
  moves: number;
  href: string;
  drop: () => void;
}


export function useResumeFight(): ResumeFightView | null {
  const { fight, setFight } = useUnfinishedFight();
  const { bosses } = useBossList();
  const drop = useCallback(() => setFight(null), [setFight]);

  const boss = fight ? (bosses.find((candidate) => candidate.id === fight.bossId) ?? null) : null;
  if (!fight || !boss) return null;

  return {
    bossName: boss.name,
    
    moves: Math.ceil(fight.moves.length / 2),
    href: bossHref(boss.id),
    drop,
  };
}
