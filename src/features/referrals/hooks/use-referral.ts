import { useQuery } from '@tanstack/react-query';
import { referralsApi } from '@/api/referrals';
import { useAuth } from '@/features/auth/hooks/use-auth';


export function useReferral() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['referrals', 'me', user?.id],
    queryFn: () => referralsApi.me(),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
    retry: false,
  });
}
