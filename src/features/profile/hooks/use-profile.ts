import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { useProfileStore } from './profile-store';


export function useProfile() {
  const user = useAuthStore((s) => s.user);
  const profile = useProfileStore((s) => s.profile);
  return { user, profile, tier: profile?.tier ?? null };
}
