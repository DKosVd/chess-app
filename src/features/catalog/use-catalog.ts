import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CourseCard } from '@/api/catalog';
import { useAccess } from '@/features/access/use-access';
import { useAuthStore } from '@/features/auth/auth-store';
import { COURSE_PAGE_SIZE } from './constants';
import { catalogCoursesQueryOptions } from './queries';


export function useCatalogCourses() {
  const userId = useAuthStore((s) => s.user?.id);
  const { canSeePremium } = useAccess();
  const [page, setPage] = useState(1);

  const query = useQuery(catalogCoursesQueryOptions(userId, page));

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
