import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { studiesApi, type StudyCreateInput, type StudyUpdateInput } from '@/api/studies';
import { pgnHref } from '@/features/analysis/constants';
import { downloadPgn, pgnFileName } from '@/features/analysis/utils/download-pgn';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { ROUTES } from '@/routes';
import {
  studiesListQueryOptions,
  studyDetailQueryOptions,
  studiesKeys,
  studyMembersQueryOptions,
  studyPgnQueryOptions,
  studyRemovedMembersQueryOptions,
} from '../api/queries';


export function useStudiesList(scope: 'owned' | 'shared', page: number) {
  const { user } = useAuth();
  return useQuery(studiesListQueryOptions(user?.id, scope, page));
}


export function useStudy(id: string | undefined) {
  const { user } = useAuth();
  return useQuery(studyDetailQueryOptions(id, user?.id));
}


export function useStudyMembers(id: string | undefined, enabled: boolean) {
  return useQuery(studyMembersQueryOptions(id, enabled));
}


export function useStudyRemovedMembers(id: string | undefined, enabled: boolean) {
  return useQuery(studyRemovedMembersQueryOptions(id, enabled));
}


export function useStudyPgn(id: string | undefined, enabled = true) {
  return useQuery(studyPgnQueryOptions(id, enabled));
}


export function useJoinStudy(token: string | undefined) {
  return useQuery({
    queryKey: ['studies', 'join', token],
    queryFn: () => studiesApi.join(token as string),
    enabled: Boolean(token),
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
}


export function useStudyPgnActions(id: string | undefined) {
  const [, navigate] = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function withPgn(action: (pgn: string) => void) {
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      action(await studiesApi.pgn(id));
    } catch {
      setError('pgn_unavailable');
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    error,
    download: () => withPgn((pgn) => downloadPgn(pgn, pgnFileName())),
    analyze: () => withPgn((pgn) => navigate(pgnHref(pgn))),
  };
}


export function useCreateStudy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: StudyCreateInput) => studiesApi.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studiesKeys.all });
    },
  });
}


export function useStudyEditor(id: string | undefined) {
  const queryClient = useQueryClient();

  const update = useMutation({
    mutationFn: ({ input, version }: { input: StudyUpdateInput; version: number }) =>
      studiesApi.update(id as string, input, version),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studiesKeys.all });
    },
  });

  const replacePgn = useMutation({
    mutationFn: ({ pgn, version }: { pgn: string; version: number }) =>
      studiesApi.replacePgn(id as string, pgn, version),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studiesKeys.all });
    },
  });

  const remove = useMutation({
    mutationFn: () => studiesApi.remove(id as string),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studiesKeys.all });
    },
  });

  return { update, replacePgn, remove };
}


export function useStudyShare(id: string | undefined) {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: () => studiesApi.share(id as string),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studiesKeys.all });
    },
  });

  const revoke = useMutation({
    mutationFn: () => studiesApi.revokeShare(id as string),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studiesKeys.all });
    },
  });

  return { create, revoke };
}


export function useRemoveStudyMember(id: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => studiesApi.removeMember(id as string, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studiesKeys.members(id) });
      void queryClient.invalidateQueries({ queryKey: studiesKeys.removedMembers(id) });
      void queryClient.invalidateQueries({ queryKey: studiesKeys.all });
    },
  });
}


export function useRestoreStudyMember(id: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => studiesApi.restoreMember(id as string, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studiesKeys.members(id) });
      void queryClient.invalidateQueries({ queryKey: studiesKeys.removedMembers(id) });
      void queryClient.invalidateQueries({ queryKey: studiesKeys.all });
    },
  });
}


export function useAfterStudyDelete() {
  const [, navigate] = useLocation();
  return () => navigate(ROUTES.studies, { replace: true });
}
