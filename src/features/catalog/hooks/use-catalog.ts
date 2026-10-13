import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CourseCard, CourseFilters } from '@/api/catalog';
import { useAccess } from '@/features/access/hooks/use-access';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { COURSE_PAGE_SIZE, courseFiltersKey } from '@/features/catalog/constants';
import { catalogCoursesQueryOptions } from '@/features/catalog/api/queries';


export function useCatalogCourses(filters: CourseFilters = {}) {
  const userId = useAuthStore((s) => s.user?.id);
  const { canSeePremium } = useAccess();
  const [page, setPage] = useState(1);

  
  
  
  const filtersKey = courseFiltersKey(filters);
  const [appliedKey, setAppliedKey] = useState(filtersKey);
  if (appliedKey !== filtersKey) {
    setAppliedKey(filtersKey);
    setPage(1);
  }

  const query = useQuery(catalogCoursesQueryOptions(userId, page, filters));

  const courses = useMemo<CourseCard[]>(
    () => (query.data?.items ?? []).filter((course) => canSeePremium(course.premium)),
    [query.data, canSeePremium],
  );

  const total = query.data?.total ?? 0;
  
  
  const responseSize = query.data?.pageSize ?? 0;
  const pageSize = responseSize > 0 ? responseSize : COURSE_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return {
    courses,
    
    page: Math.min(page, totalPages),
    setPage,
    totalPages,
    total,
    isLoading: query.isLoading,
    isError: query.isError,
    
    isFetching: query.isFetching,
    
    refetch: () => {
      void query.refetch();
    },
  };
}
