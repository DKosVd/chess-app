import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { CHAPTER_PAGE_SIZE } from '@/features/catalog/constants';
import { catalogChapterQueryOptions } from '@/features/catalog/api/queries';


export function useCourseChapters(courseId: string | undefined, chapterId: string | null) {
  const userId = useAuthStore((s) => s.user?.id);
  const [paging, setPaging] = useState<{ chapterId: string | null; page: number }>({
    chapterId,
    page: 1,
  });

  const page = paging.chapterId === chapterId ? paging.page : 1;
  const setPage = useCallback(
    (next: number) => setPaging({ chapterId, page: Math.max(1, next) }),
    [chapterId],
  );

  const query = useQuery(catalogChapterQueryOptions(courseId, chapterId, userId, page));

  const total = query.data?.total ?? 0;
  const responseSize = query.data?.pageSize ?? 0;
  const pageSize = responseSize > 0 ? responseSize : CHAPTER_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return {
    variations: query.data?.items ?? [],
    page: Math.min(page, totalPages),
    setPage,
    totalPages,
    total,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
  };
}


export type CourseLines = ReturnType<typeof useCourseChapters>;
