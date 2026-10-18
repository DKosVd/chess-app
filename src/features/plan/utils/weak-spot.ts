import { progressCategoryName } from '@/features/progress/utils/category-label';


export function weakSpotText(categories: readonly string[] | null | undefined): string | null {
  const labels = (categories ?? []).map((code) => progressCategoryName(code));
  return labels.length > 0 ? labels.join(' · ') : null;
}
