import { useAuthStore } from '@/features/auth/auth-store';
import { useProfileStore } from '@/features/profile/profile-store';
import {
  APP_NAV_ITEMS,
  FEATURE_ACCESS,
  type AccessFeature,
  type AppNavItem,
} from '@/features/access/constants';
import type { Tier } from '@/api/auth';
import { isGroupKnown } from '@/features/diagnostic/diagnostic-status';


export function useFeatureAccess() {
  const user = useAuthStore((s) => s.user ?? null);
  const tier = useProfileStore((s) => s.profile?.tier ?? null);
  const groupKnown = isGroupKnown(user?.id);

  const canAccess = (feature: AccessFeature): boolean =>
    tier !== null && (FEATURE_ACCESS[feature] as readonly Tier[]).includes(tier);

  const navItems: AppNavItem[] =
    tier === null
      ? []
      : APP_NAV_ITEMS.filter(
          (item) =>
            (!item.feature || (FEATURE_ACCESS[item.feature] as readonly Tier[]).includes(tier)) &&
            !(item.hideWhenGroupKnown && groupKnown),
        );

  return { tier, canAccess, navItems };
}
