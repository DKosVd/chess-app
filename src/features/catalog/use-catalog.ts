import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CourseCard } from '@/api/catalog';
import type { Tier } from '@/api/auth';
import { useAuthStore } from '@/features/auth/auth-store';
import { useProfileStore } from '@/features/profile/profile-store';
import { catalogCoursesQueryOptions } from './queries';


export function isPremiumVisible(tier: Tier | null | undefined, premium: boolean): boolean {
  return !premium || tier === 'LITE' || tier === 'PRO';
}


export function useCatalogCourses() {
  const userId = useAuthStore((s) => s.user?.id);
  const tier = useProfileStore((s) => s.profile?.tier ?? null);

  const query = useQuery(catalogCoursesQueryOptions(userId));

  const courses = useMemo<CourseCard[]>(
    () => (query.data ?? []).filter((course) => isPremiumVisible(tier, course.premium)),
    [query.data, tier],
  );

  return {
    courses,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
