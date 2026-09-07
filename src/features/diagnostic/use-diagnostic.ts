import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { diagnosticApi, type DiagnosticResult } from '@/api/diagnostic';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { useAuthStore } from '@/features/auth/auth-store';
import { useSessionFlow } from '@/features/session/use-session-flow';
import { markGroupKnown } from './diagnostic-status';


export function useDiagnosticPage() {
  const flow = useSessionFlow('diagnostic');
  const userId = useAuthStore((s) => s.user?.id);

  const [skipConfirm, setSkipConfirm] = useState(false);
  const [skipBusy, setSkipBusy] = useState(false);

  const confirmSkip = useCallback(() => setSkipConfirm(true), []);
  const cancelSkip = useCallback(() => setSkipConfirm(false), []);

  const doSkip = useCallback(async () => {
    setSkipConfirm(false);
    setSkipBusy(true);
    try {
      await flow.skipDiagnostic();
    } finally {
      setSkipBusy(false);
    }
  }, [flow]);

  return {
    ...flow,
    userId,
    skipConfirm,
    skipBusy,
    confirmSkip,
    cancelSkip,
    doSkip,
  };
}


export function useDiagnosticResult(enabled: boolean, userId: string | undefined) {
  const query = useQuery({
    queryKey: ['diagnostic', 'result', userId],
    queryFn: () => diagnosticApi.result(),
    enabled: Boolean(enabled && userId),
    staleTime: 0,
    retry: false,
  });

  const notFound =
    query.error instanceof ApiError && query.error.status === HTTP_STATUS.NOT_FOUND;

  useEffect(() => {
    if (userId && query.data) markGroupKnown(userId);
  }, [userId, query.data]);

  return {
    result: query.data as DiagnosticResult | undefined,
    isLoading: query.isLoading,
    isError: Boolean(query.isError) && !notFound,
    notFound,
  };
}
