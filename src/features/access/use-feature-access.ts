import { useProfileStore } from '@/features/profile/profile-store';
import {
  APP_NAV_ITEMS,
  FEATURE_ACCESS,
  type AccessFeature,
  type AppNavItem,
} from '@/features/access/constants';
import type { Tier } from '@/api/auth';


export function useFeatureAccess() {
  const tier = useProfileStore((s) => s.profile?.tier ?? null);

  const canAccess = (feature: AccessFeature): boolean =>
    tier !== null && (FEATURE_ACCESS[feature] as readonly Tier[]).includes(tier);

  const navItems: AppNavItem[] =
    tier === null
      ? []
      : APP_NAV_ITEMS.filter(
          (item) =>
            !item.feature || (FEATURE_ACCESS[item.feature] as readonly Tier[]).includes(tier),
        );

  return { tier, canAccess, navItems };
}
