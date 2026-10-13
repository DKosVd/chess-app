import { useCallback } from 'react';
import { useLocation, useSearch } from 'wouter';
import type { CourseFilters } from '@/api/catalog';
import {
  catalogHref,
  courseFiltersFromSearch,
  hasCourseFilters,
  tabFromSearch,
} from '@/features/catalog/constants';


export function useCourseFilters(): {
  filters: CourseFilters;
  setFilters: (next: CourseFilters) => void;
  reset: () => void;
  hasFilters: boolean;
} {
  const search = useSearch();
  const [, navigate] = useLocation();
  const filters = courseFiltersFromSearch(search);
  
  
  const tab = tabFromSearch(search);

  const setFilters = useCallback(
    (next: CourseFilters) => {
      navigate(catalogHref(tab, next), { replace: true });
    },
    [navigate, tab],
  );

  const reset = useCallback(() => {
    navigate(catalogHref(tab), { replace: true });
  }, [navigate, tab]);

  return { filters, setFilters, reset, hasFilters: hasCourseFilters(filters) };
}
