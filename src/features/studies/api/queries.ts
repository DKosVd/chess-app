import { queryOptions } from '@tanstack/react-query';
import { studiesApi, type StudyScope } from '@/api/studies';
import { STUDY_PAGE_SIZE } from '@/features/studies/constants';


export const studiesKeys = {
  all: ['studies'] as const,
  list: (userId: string | undefined, scope: StudyScope, page: number) =>
    ['studies', 'list', userId, scope, page, STUDY_PAGE_SIZE] as const,
  detail: (id: string | undefined, userId: string | undefined) =>
    ['studies', 'detail', id, userId] as const,
  members: (id: string | undefined) => ['studies', 'members', id] as const,
  removedMembers: (id: string | undefined) => ['studies', 'members', 'removed', id] as const,
  pgn: (id: string | undefined) => ['studies', 'pgn', id] as const,
  emojis: (userId: string | undefined) => ['studies', 'emojis', userId] as const,
};


export function studiesListQueryOptions(
  userId: string | undefined,
  scope: StudyScope,
  page: number,
) {
  return queryOptions({
    queryKey: studiesKeys.list(userId, scope, page),
    queryFn: () => studiesApi.list(scope, page, STUDY_PAGE_SIZE),
    enabled: Boolean(userId),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
}


export function studyDetailQueryOptions(id: string | undefined, userId: string | undefined) {
  return queryOptions({
    queryKey: studiesKeys.detail(id, userId),
    queryFn: () => studiesApi.get(id as string),
    enabled: Boolean(userId && id),
    staleTime: 30_000,
    retry: false,
  });
}


export function studyMembersQueryOptions(id: string | undefined, enabled: boolean) {
  return queryOptions({
    queryKey: studiesKeys.members(id),
    queryFn: () => studiesApi.members(id as string),
    enabled: Boolean(id && enabled),
    staleTime: 0,
    retry: false,
  });
}


export function studyRemovedMembersQueryOptions(id: string | undefined, enabled: boolean) {
  return queryOptions({
    queryKey: studiesKeys.removedMembers(id),
    queryFn: () => studiesApi.removedMembers(id as string),
    enabled: Boolean(id && enabled),
    staleTime: 0,
    retry: false,
  });
}


export function studyPgnQueryOptions(id: string | undefined, enabled: boolean) {
  return queryOptions({
    queryKey: studiesKeys.pgn(id),
    queryFn: () => studiesApi.pgn(id as string),
    enabled: Boolean(id && enabled),
    staleTime: 30_000,
    retry: false,
  });
}


export function studyEmojisQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: studiesKeys.emojis(userId),
    queryFn: () => studiesApi.emojis(),
    enabled: Boolean(userId),
    staleTime: 24 * 60 * 60 * 1000,
  });
}
