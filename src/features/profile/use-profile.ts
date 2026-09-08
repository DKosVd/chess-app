import type { Tier } from '@/api/auth';
import { useAuthStore } from '@/features/auth/auth-store';
import { useProfileStore } from './profile-store';


export function useProfile() {
  const user = useAuthStore((s) => s.user);
  const profile = useProfileStore((s) => s.profile);
  return { user, profile, tier: profile?.tier ?? null };
}


export function useTier(): Tier {
  return useProfileStore((s) => s.profile?.tier ?? 'FREE');
}
