import { useMemo } from 'react';
import { progressCategoryName } from '@/features/progress/utils/category-label';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import {
  categoryRadarAxes,
  radarGeometry,
  type RadarGeometry,
} from '@/features/stats/utils/radar-geometry';


export function useCategoryRadar(): RadarGeometry | null {
  const categories = useProfileStore((state) => state.profile?.categories);

  
  
  const axes = useMemo(() => categoryRadarAxes(categories, progressCategoryName), [categories]);
  return useMemo(() => radarGeometry(axes), [axes]);
}
