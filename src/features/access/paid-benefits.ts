import { PLAN_COMPARISON } from '@/features/billing/plan-comparison';
import { canAccess } from './access';


export function paidBenefits(): string[] {
  return PLAN_COMPARISON.filter(
    (row) => canAccess('LITE', row.feature) && !canAccess('FREE', row.feature),
  ).map((row) => row.label);
}


export const PAID_BENEFITS: readonly string[] = paidBenefits();
