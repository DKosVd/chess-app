import { useAuth } from '@/features/auth/hooks/use-auth';
import { useProgress } from '@/features/progress/hooks/use-progress';


export function useStreakHero() {
  const { user } = useAuth();
  const progress = useProgress(user?.id);

  return {
    streak: progress.data?.streak ?? 0,
    history: progress.data?.history ?? [],
    isPending: progress.isLoading,
  };
}
