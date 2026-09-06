import { request, USE_MOCKS } from '@/lib/api';
import { billingMock } from '@/mocks/billing-mock';
import { getAccessToken } from '@/features/auth/auth-store';




export type BillingStatus = 'TRIALING' | 'ACTIVE';


export interface SubscriptionInfo {
  status: BillingStatus;
  tier: 'LITE';
  
  trialEndsAt: string | null;
}

export const billingApi = {
  
  async trial(paymentMethodToken: string): Promise<SubscriptionInfo> {
    return USE_MOCKS
      ? billingMock.trial(paymentMethodToken)
      : request<SubscriptionInfo>('/billing/trial', {
          method: 'POST',
          body: { paymentMethodToken },
          token: getAccessToken(),
        });
  },

  
  async confirmLite(): Promise<SubscriptionInfo> {
    return USE_MOCKS
      ? billingMock.confirmLite()
      : request<SubscriptionInfo>('/billing/confirm-lite', {
          method: 'POST',
          token: getAccessToken(),
        });
  },

  
  async status(): Promise<SubscriptionInfo | null> {
    return USE_MOCKS
      ? billingMock.status()
      : request<SubscriptionInfo | null>('/billing/status', {
          token: getAccessToken(),
        });
  },
};
