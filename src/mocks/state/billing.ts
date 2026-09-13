import { ApiError } from '@/lib/api';
import { BILLING_TRIAL_DAYS, BILLING_TRIAL_TOKEN, HTTP_STATUS } from '@/constants';
import type { SubscriptionInfo } from '@/api/billing';
import { uuid } from '@/mocks/uuid';



export type MockBillingStatus = 'TRIALING' | 'ACTIVE';

export interface MockBillingEntry {
  status: MockBillingStatus;
  trialEndsAt: string | null;
  activatedAt: string;
}


const billingByUser = new Map<string, MockBillingEntry>();


export function resetBillingState(): void {
  billingByUser.clear();
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function isActive(entry: MockBillingEntry, now: number = Date.now()): boolean {
  if (entry.status === 'ACTIVE') return true;
  return entry.trialEndsAt !== null && new Date(entry.trialEndsAt).getTime() > now;
}

function toView(entry: MockBillingEntry): SubscriptionInfo {
  return { status: entry.status, tier: 'LITE', trialEndsAt: entry.trialEndsAt };
}


export function billingEntryOf(userId: string): MockBillingEntry | null {
  return billingByUser.get(userId) ?? null;
}

export function startTrial(userId: string, paymentMethodToken: string): SubscriptionInfo {
  if (paymentMethodToken !== BILLING_TRIAL_TOKEN) {
    throw new ApiError('Invalid payment method token', HTTP_STATUS.BAD_REQUEST);
  }
  if (billingByUser.has(userId)) {
    throw new ApiError('Subscription already exists', HTTP_STATUS.CONFLICT);
  }
  const entry: MockBillingEntry = {
    status: 'TRIALING',
    trialEndsAt: addDaysIso(BILLING_TRIAL_DAYS),
    activatedAt: new Date().toISOString(),
  };
  billingByUser.set(userId, entry);
  return toView(entry);
}

export function confirmLite(userId: string): SubscriptionInfo {
  const entry = billingByUser.get(userId);
  if (!entry || !isActive(entry)) {
    throw new ApiError('No active trial to confirm', HTTP_STATUS.CONFLICT);
  }
  const active: MockBillingEntry = {
    status: 'ACTIVE',
    trialEndsAt: null,
    activatedAt: entry.activatedAt,
  };
  billingByUser.set(userId, active);
  return toView(active);
}

export function billingStatus(userId: string): SubscriptionInfo | null {
  const entry = billingByUser.get(userId);
  if (!entry || !isActive(entry)) return null;
  return toView(entry);
}


export { uuid };
