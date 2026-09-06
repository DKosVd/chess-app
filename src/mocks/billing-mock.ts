import { ApiError } from '@/lib/api';
import { BILLING_TRIAL_DAYS, BILLING_TRIAL_TOKEN, HTTP_STATUS } from '@/constants';
import type { SubscriptionInfo } from '@/api/billing';
import { currentMockUserId } from '@/mocks/mock-user';
import {
  clearBillingEntry,
  isBillingActive,
  readBillingEntry,
  writeBillingEntry,
  type MockBillingEntry,
} from '@/mocks/billing-db';



function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function requireAuthUserId(): string {
  const userId = currentMockUserId();
  if (!userId) {
    throw new ApiError('Unauthorized', HTTP_STATUS.UNAUTHORIZED);
  }
  return userId;
}

function toView(entry: MockBillingEntry): SubscriptionInfo {
  return { status: entry.status, tier: 'LITE', trialEndsAt: entry.trialEndsAt };
}

export const billingMock = {
  async trial(paymentMethodToken: string): Promise<SubscriptionInfo> {
    const userId = requireAuthUserId();
    if (paymentMethodToken !== BILLING_TRIAL_TOKEN) {
      throw new ApiError('Invalid payment method token', HTTP_STATUS.BAD_REQUEST);
    }
    if (readBillingEntry(userId)) {
      throw new ApiError('Subscription already exists', HTTP_STATUS.CONFLICT);
    }
    const entry: MockBillingEntry = {
      status: 'TRIALING',
      trialEndsAt: addDaysIso(BILLING_TRIAL_DAYS),
      activatedAt: new Date().toISOString(),
    };
    writeBillingEntry(userId, entry);
    return toView(entry);
  },

  async confirmLite(): Promise<SubscriptionInfo> {
    const userId = requireAuthUserId();
    const entry = readBillingEntry(userId);
    if (!entry || !isBillingActive(entry)) {
      throw new ApiError('No active trial to confirm', HTTP_STATUS.CONFLICT);
    }
    const active: MockBillingEntry = {
      status: 'ACTIVE',
      trialEndsAt: null,
      activatedAt: entry.activatedAt,
    };
    writeBillingEntry(userId, active);
    return toView(active);
  },

  async status(): Promise<SubscriptionInfo | null> {
    const userId = currentMockUserId();
    if (!userId) return null;
    const entry = readBillingEntry(userId);
    if (!entry || !isBillingActive(entry)) return null;
    return toView(entry);
  },
};


export function __resetBilling(userId: string): void {
  clearBillingEntry(userId);
}
