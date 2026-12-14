import { useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { useProgress } from '@/features/progress/hooks/use-progress';


export interface TopCounters {
  level: number | null;
  
  levelXp: number | null;
  levelXpToNext: number | null;
  streak: number | null;
  rating: number | null;
  
  questsDone: number | null;
  questsTotal: number | null;
  pebbles: number | null;
}


function rounded(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : null;
}


export function useTopCounters(): TopCounters {
  const userId = useAuth().user?.id;
  const gamification = useGamification();
  const progress = useProgress(userId);

  return useMemo<TopCounters>(() => {
    const profile = gamification.data?.profile;
    const items = gamification.data?.day.items ?? [];
    const questsTotal = items.length > 0 ? items.length : null;

    return {
      level: profile?.level ?? null,
      levelXp: profile?.levelXp ?? null,
      levelXpToNext: profile?.levelXpToNext ?? null,
      streak: profile?.streak ?? null,
      rating: rounded(progress.data?.trainingRating),
      questsDone:
        questsTotal === null ? null : items.filter((item) => item.done >= item.target).length,
      questsTotal,
      pebbles: profile?.pebbles ?? null,
    };
  }, [gamification.data, progress.data]);
}
