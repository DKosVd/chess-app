import { useMemo } from 'react';
import type { CategoryRatingHistory } from '@/api/progress';
import { progressCategoryName } from '@/features/progress/utils/category-label';
import {
  categoryRadarAxes,
  radarGeometry,
  type RadarGeometry,
  type RadarInput,
} from '@/features/stats/utils/radar-geometry';


export function useCategoryRadar(categories: readonly CategoryRatingHistory[] | undefined): {
  axes: RadarInput[];
  geometry: RadarGeometry | null;
} {
  
  
  const axes = useMemo(() => categoryRadarAxes(categories, progressCategoryName), [categories]);
  const geometry = useMemo(() => radarGeometry(axes), [axes]);

  return { axes, geometry };
}
