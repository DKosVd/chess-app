import { useProfileStore } from '@/features/profile/profile-store';


export function usePuzzleStats() {
  const rating = useProfileStore((state) => state.profile?.puzzleRating ?? null);
  const games = useProfileStore((state) => state.profile?.puzzleGames ?? 0);

  return { rating, games };
}
