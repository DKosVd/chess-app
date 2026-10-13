import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { profileApi, type ThemeRating } from '@/api/profile';
import { toggleTrackedTheme, TRACKED_THEMES_MAX } from '@/features/profile/constants';
import { useProfileStore } from './profile-store';


export function useTrackedThemes() {
  const profile = useProfileStore((state) => state.profile);
  const setProfile = useProfileStore((state) => state.setProfile);
  const [limitHit, setLimitHit] = useState(false);

  const themes: ThemeRating[] = profile?.themes ?? [];
  const tracked: string[] = profile?.trackedThemeIds ?? [];

  const save = useMutation({
    mutationFn: (themeIds: string[]) => profileApi.updateTrackedThemes(themeIds),
    onSuccess: (updated) => setProfile(updated),
  });

  
  
  const toggle = (themeId: string) => {
    
    
    if (save.isPending) return;
    const next = toggleTrackedTheme(tracked, themeId, themes);
    if (!next) {
      setLimitHit(true);
      return;
    }
    setLimitHit(false);
    save.mutate(next);
  };

  return {
    themes,
    tracked,
    toggle,
    isPending: save.isPending,
    isError: save.isError,
    limitHit,
    max: TRACKED_THEMES_MAX,
  };
}
