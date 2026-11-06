import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { eventsApi, type EventResultRequest } from '@/api/events';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import {
  eventLevelQueryOptions,
  eventQueryOptions,
  eventsListQueryOptions,
} from '@/features/events/api/queries';


export function useEvents() {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery(eventsListQueryOptions(userId));
}


export function useEvent(id: string | undefined) {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery(eventQueryOptions(id, userId));
}


export function useEventLevel(eventId: string | undefined, levelId: string | undefined) {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery(eventLevelQueryOptions(eventId, levelId, userId));
}


export function useSubmitEventResult(eventId: string | undefined) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ attemptId, body }: { attemptId: string; body: EventResultRequest }) =>
      eventsApi.submitResult(eventId as string, attemptId, body),
    onSuccess: () => {
      
      
      
      void queryClient.invalidateQueries({ queryKey: ['events', 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['events', 'detail'] });
    },
  });

  return {
    submit: mutation.mutate,
    sending: mutation.isPending,
    failed: mutation.isError,
    retry: mutation.reset,
    data: mutation.data,
  };
}
