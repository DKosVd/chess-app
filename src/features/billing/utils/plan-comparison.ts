import type { Tier } from '@/api/auth';
import { BILLING_TRIAL_DAYS } from '@/constants';
import type { AccessFeature, AccessLimit } from '@/features/access/constants';
import { LIMITS } from '@/features/access/constants';
import { canAccess, limitOf } from '@/features/access/utils/access';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';




export const COMPARISON_TIERS: readonly Tier[] = ['FREE', 'LITE', 'PRO'];


export const COMPARISON_FEATURES = [
  'training',
  'plan',
  'catalog',
  'review',
  'challenge',
  'playground',
] as const satisfies readonly AccessFeature[];


export type ComparisonFeature = (typeof COMPARISON_FEATURES)[number];


export type PlanCell = 'yes' | 'limits' | 'no';


const FEATURE_LIMITS: Partial<Record<AccessFeature, readonly AccessLimit[]>> = {
  catalog: ['catalogIdeas', 'catalogGames'],
};


export function planCell(tier: Tier, feature: AccessFeature): PlanCell {
  if (!canAccess(tier, feature)) return 'no';
  return isLimited(tier, feature) ? 'limits' : 'yes';
}


function isLimited(tier: Tier, feature: AccessFeature): boolean {
  return (FEATURE_LIMITS[feature] ?? []).some((limit) => Number.isFinite(limitOf(tier, limit)));
}


export interface PlanComparisonRow {
  feature: ComparisonFeature;
  label: string;
  cells: Record<Tier, PlanCell>;
}


export function planComparison(): PlanComparisonRow[] {
  return COMPARISON_FEATURES.map((feature) => ({
    feature,
    label: STR.billing.features[feature],
    cells: {
      FREE: planCell('FREE', feature),
      LITE: planCell('LITE', feature),
      PRO: planCell('PRO', feature),
    },
  }));
}


export const PLAN_COMPARISON: readonly PlanComparisonRow[] = planComparison();


export function planLimitsNote(): string | null {
  const limits = Object.keys(LIMITS) as AccessLimit[];
  if (limits.length === 0) return null;

  const parts = limits.map(
    (limit) => `${LIMITS[limit]} ${pluralForm(LIMITS[limit], STR.billing.limitForms[limit])}`,
  );
  return `${STR.billing.limitsNote} ${parts.join(', ')}.`;
}


export const PLAN_LIMITS_NOTE: string | null = planLimitsNote();


export function planConditions(trialDays: number): string[] {
  return [
    STR.billing.conditions.sandbox,
    STR.billing.conditions.noAutoCharge,
    `${STR.billing.conditions.trialDays} ${trialDays} ${pluralForm(trialDays, STR.billing.dayForms)}`,
    STR.billing.conditions.confirmStep,
  ];
}


export const PLAN_CONDITIONS: readonly string[] = planConditions(BILLING_TRIAL_DAYS);
