import { useProfileStore } from '@/features/profile/profile-store';
import { canAccess as accessFor } from '@/features/access/access';
import { APP_NAV_ITEMS, type AccessFeature, type AppNavItem } from '@/features/access/constants';


export function useFeatureAccess() {
  const tier = useProfileStore((s) => s.profile?.tier ?? null);

  const canAccess = (feature: AccessFeature): boolean => accessFor(tier, feature);

  const navItems: AppNavItem[] =
    tier === null
      ? []
      : APP_NAV_ITEMS.filter((item) => !item.feature || accessFor(tier, item.feature));

  return { tier, canAccess, navItems };
}
