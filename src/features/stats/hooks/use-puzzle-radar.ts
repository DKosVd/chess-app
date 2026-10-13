import { useCallback, useMemo, useState } from 'react';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { categoryNameOf } from '@/features/puzzles/utils/puzzle-ratings';
import { radarAxesOf, radarGeometry } from '@/features/stats/utils/radar-geometry';


export function usePuzzleRadar() {
  const status = useProfileStore((state) => state.status);
  const loadProfile = useProfileStore((state) => state.loadProfile);
  const tags = useProfileStore((state) => state.profile?.puzzles.tags);

  const axes = useMemo(() => radarAxesOf(tags, categoryNameOf), [tags]);
  const [offTags, setOffTags] = useState<readonly string[]>([]);

  const toggle = useCallback((tag: string) => {
    setOffTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }, []);

  const active = useMemo(() => axes.filter((axis) => !offTags.includes(axis.tag)), [axes, offTags]);
  const geometry = useMemo(() => radarGeometry(active), [active]);

  return { status, axes, active, offTags, geometry, toggle, retry: loadProfile };
}
