import type { TrainerSeries } from '@/features/catalog/components/move-trainer';


export type ContinueTarget = 'repeat' | 'next';

export function continueTarget(series: TrainerSeries | undefined): ContinueTarget {
  return series?.solved ? 'next' : 'repeat';
}
