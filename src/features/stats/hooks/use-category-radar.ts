import { useMemo } from 'react';
import { progressCategoryName } from '@/features/progress/utils/category-label';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import {
  categoryRadarAxes,
  radarGeometry,
  type RadarGeometry,
  type RadarInput,
} from '@/features/stats/utils/radar-geometry';


export function useCategoryRadar(): {
  axes: RadarInput[];
  geometry: RadarGeometry | null;
} {
  const categories = useProfileStore((state) => state.profile?.categories);

  
  
  const axes = useMemo(() => categoryRadarAxes(categories, progressCategoryName), [categories]);
  const geometry = useMemo(() => radarGeometry(axes), [axes]);

  return { axes, geometry };
}
