import { useEffect } from 'react';
import { useCatalogTab } from '@/features/catalog/hooks/use-catalog-tab';


export function useCatalogTabDefault(enabled: boolean): void {
  const { hasTab, setTab } = useCatalogTab();

  useEffect(() => {
    if (enabled && !hasTab) setTab('courses');
  }, [enabled, hasTab, setTab]);
}
