import { useProfileStore } from '@/features/profile/hooks/profile-store';


export function usePuzzleStats() {
  const rating = useProfileStore((state) => state.profile?.puzzles.rating ?? null);
  const games = useProfileStore((state) => state.profile?.puzzles.games ?? 0);
  const tags = useProfileStore((state) => state.profile?.puzzles.tags);

  return { rating, games, tags };
}
