import { ApiError } from '@/lib/api';
import { BILLING_TRIAL_DAYS, BILLING_TRIAL_TOKEN, HTTP_STATUS } from '@/constants';
import type { BillingStatus, SubscriptionInfo } from '@/api/billing';
import { authMockSetTier } from '@/mocks/auth-mock';
import { currentMockUserId } from '@/mocks/mock-user';
import {
  readBillingLocal,
  writeBillingLocal,
  type LocalSubscription,
} from '@/features/billing/billing-store';



interface StoredBilling {
  status: BillingStatus;
  trialEndsAt: string | null;
  activatedAt: string;
}


const billingByUser: Record<string, StoredBilling> = {};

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


function fromLocal(local: LocalSubscription | null): StoredBilling | null {
  if (!local || local.subscription === 'NONE') return null;
  return {
    status: local.subscription,
    trialEndsAt: local.trialEndsAt,
    activatedAt: '',
  };
}


function entryFor(userId: string): StoredBilling | null {
  return billingByUser[userId] ?? fromLocal(readBillingLocal(userId));
}

function toView(userId: string): SubscriptionInfo {
  const entry = entryFor(userId)!;
  return { status: entry.status, tier: 'LITE', trialEndsAt: entry.trialEndsAt };
}

export const billingMock = {
  async trial(paymentMethodToken: string): Promise<SubscriptionInfo> {
    const userId = requireAuthUserId();
    if (paymentMethodToken !== BILLING_TRIAL_TOKEN) {
      throw new ApiError('Invalid payment method token', HTTP_STATUS.BAD_REQUEST);
    }
    if (entryFor(userId)) {
      throw new ApiError('Subscription already exists', HTTP_STATUS.CONFLICT);
    }
    
    authMockSetTier(userId, 'LITE');
    billingByUser[userId] = {
      status: 'TRIALING',
      trialEndsAt: addDaysIso(BILLING_TRIAL_DAYS),
      activatedAt: new Date().toISOString(),
    };
    return toView(userId);
  },

  async confirmLite(): Promise<SubscriptionInfo> {
    const userId = requireAuthUserId();
    const entry = entryFor(userId);
    if (!entry) {
      throw new ApiError('No subscription to confirm', HTTP_STATUS.CONFLICT);
    }
    billingByUser[userId] = {
      status: 'ACTIVE',
      trialEndsAt: null,
      activatedAt: entry.activatedAt || new Date().toISOString(),
    };
    
    writeBillingLocal(userId, {
      subscription: 'ACTIVE',
      trialEndsAt: null,
    });
    return toView(userId);
  },

  async status(): Promise<SubscriptionInfo | null> {
    const userId = currentMockUserId();
    if (!userId || !entryFor(userId)) return null;
    return toView(userId);
  },
};

