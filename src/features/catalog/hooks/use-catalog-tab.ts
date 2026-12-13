import { useCallback } from 'react';
import { useLocation, useSearch } from 'wouter';
import {
  catalogTabHref,
  hasCatalogTab,
  tabFromSearch,
  type CatalogTabId,
} from '@/features/catalog/constants';


export function useCatalogTab(): {
  tab: CatalogTabId;
  
  hasTab: boolean;
  setTab: (tab: CatalogTabId) => void;
} {
  const search = useSearch();
  const [, navigate] = useLocation();
  const tab = tabFromSearch(search);
  const hasTab = hasCatalogTab(search);

  const setTab = useCallback(
    (next: CatalogTabId) => {
      if (next === tab && hasTab) return;
      navigate(catalogTabHref(next), { replace: true });
    },
    [navigate, tab, hasTab],
  );

  return { tab, hasTab, setTab };
}
