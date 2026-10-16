import { STR } from '@/ui/strings';


export function progressCategoryName(code: string): string {
  const labels = STR.session.categoryLabels as Record<string, string>;
  return labels[code] ?? code;
}
