import { useMemo } from 'react';
import type { NavEntry } from '@/features/access/access';
import { navItemsOf } from '@/features/access/access';
import type { AppNavId } from '@/features/access/constants';
import { useAccess } from '@/features/access/use-access';
import type { LucideIcon } from 'lucide-react';


const QUICK_ACCESS_IDS: readonly AppNavId[] = ['trainDrills', 'trainPuzzles', 'analysis'];


export interface QuickLink {
  id: AppNavId;
  href: string;
  label: string;
  icon: LucideIcon;
}

export function useQuickAccess(entries: readonly NavEntry[]): QuickLink[] {
  const access = useAccess();

  return useMemo(() => {
    const flat: QuickLink[] = navItemsOf(entries, access.canAccess).flatMap((item) => [
      { id: item.id, href: item.href, label: item.label, icon: item.icon },
      ...(item.children ?? []),
    ]);
    return flat.filter((link) => QUICK_ACCESS_IDS.includes(link.id));
  }, [entries, access.canAccess]);
}
