import { useLocation } from 'wouter';
import type { NavMetrics } from '@/features/access/constants';
import {
  activeTabOf,
  hasPendingNav,
  type MobileTab,
} from '@/features/shell/utils/mobile-tab-bar-mode';


export interface MobileTabBarState {
  
  active: MobileTab | null;
  
  pending: boolean;
}

export function useMobileTabBar(metrics: NavMetrics | undefined): MobileTabBarState {
  const [location] = useLocation();

  return {
    active: activeTabOf(location),
    pending: hasPendingNav(metrics),
  };
}
