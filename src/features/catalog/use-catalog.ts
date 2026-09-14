import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CourseCard } from '@/api/catalog';
import { useAccess } from '@/features/access/use-access';
import { useAuthStore } from '@/features/auth/auth-store';
import { catalogCoursesQueryOptions } from './queries';


export function useCatalogCourses() {
  const userId = useAuthStore((s) => s.user?.id);
  const { canSeePremium } = useAccess();

  const query = useQuery(catalogCoursesQueryOptions(userId));

  const courses = useMemo<CourseCard[]>(
    () => (query.data ?? []).filter((course) => canSeePremium(course.premium)),
    [query.data, canSeePremium],
  );

  return {
    courses,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
