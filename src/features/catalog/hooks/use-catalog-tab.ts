import { useCallback } from 'react';
import { useLocation, useSearch } from 'wouter';
import { catalogTabHref, tabFromSearch, type CatalogTabId } from '@/features/catalog/constants';


export function useCatalogTab(): { tab: CatalogTabId; setTab: (tab: CatalogTabId) => void } {
  const search = useSearch();
  const [, navigate] = useLocation();
  const tab = tabFromSearch(search);

  const setTab = useCallback(
    (next: CatalogTabId) => {
      if (next === tab) return;
      navigate(catalogTabHref(next), { replace: true });
    },
    [navigate, tab],
  );

  return { tab, setTab };
}
