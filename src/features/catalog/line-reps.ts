import type { VariationProgress } from '@/api/catalog';


export function progressChanged(
  next: VariationProgress,
  before: VariationProgress | null | undefined,
): boolean {
  
  if (!before) return (next.trainedCount ?? 0) > 0;

  return (
    (next.trainedCount ?? 0) !== (before.trainedCount ?? 0) ||
    (next.failures ?? 0) !== (before.failures ?? 0) ||
    (next.independentSolves ?? 0) !== (before.independentSolves ?? 0) ||
    next.status !== before.status
  );
}
