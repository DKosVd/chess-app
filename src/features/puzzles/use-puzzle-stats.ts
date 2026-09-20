import { useProfileStore } from '@/features/profile/profile-store';


export function usePuzzleStats() {
  const rating = useProfileStore((state) => state.profile?.puzzles.rating ?? null);
  const games = useProfileStore((state) => state.profile?.puzzles.games ?? 0);

  return { rating, games };
}
