import type { BillingPlan } from '@/api/billing';


export const BILLING_PLANS: readonly BillingPlan[] = [
  { tier: 'LITE', title: 'LITE', price: 1299 },
  { tier: 'PRO', title: 'PRO', price: 2399 },
];
