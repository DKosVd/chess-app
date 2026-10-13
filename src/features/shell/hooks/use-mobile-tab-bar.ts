import { useLocation } from 'wouter';
import { useSidebar } from '@/components/ui/sidebar';
import type { NavMetrics } from '@/features/access/constants';
import {
  activeTabOf,
  hasPendingNav,
  type MobileTab,
} from '@/features/shell/utils/mobile-tab-bar-mode';



export interface MobileTabBarState {
  
  active: MobileTab | null;
  
  pending: boolean;
  
  menuOpen: boolean;
  openMenu: () => void;
}

export function useMobileTabBar(metrics: NavMetrics | undefined): MobileTabBarState {
  const [location] = useLocation();
  const { drawerOpen, toggle } = useSidebar();

  return {
    active: activeTabOf(location, drawerOpen),
    pending: hasPendingNav(metrics),
    menuOpen: drawerOpen,
    openMenu: toggle,
  };
}
