import { useMemo, useState } from 'react';
import type { Achievement } from '@/api/gamification';
import { CLOSE_ACHIEVEMENT_RATIO } from '@/features/gamification/constants';

export type AchievementFilter = 'all' | 'close' | 'unlocked';


export function useAchievementFilter(items: Achievement[] | undefined) {
  const [filter, setFilter] = useState<AchievementFilter>('all');

  const visible = useMemo(() => {
    const list = items ?? [];
    if (filter === 'unlocked') return list.filter((item) => item.unlocked);
    if (filter === 'close') {
      return list.filter(
        (item) => !item.unlocked && item.done / Math.max(1, item.target) >= CLOSE_ACHIEVEMENT_RATIO,
      );
    }
    return list;
  }, [filter, items]);

  return { filter, setFilter, visible };
}
