import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';




export type BillingStatus = 'TRIALING' | 'ACTIVE';


export interface SubscriptionInfo {
  status: BillingStatus;
  tier: 'LITE';
  
  trialEndsAt: string | null;
}

export const billingApi = {
  
  async trial(paymentMethodToken: string): Promise<SubscriptionInfo> {
    return request<SubscriptionInfo>('/billing/trial', {
      method: 'POST',
      body: { paymentMethodToken },
      token: getAccessToken(),
    });
  },

  
  async confirmLite(): Promise<SubscriptionInfo> {
    return request<SubscriptionInfo>('/billing/confirm-lite', {
      method: 'POST',
      token: getAccessToken(),
    });
  },

  
  async status(): Promise<SubscriptionInfo | null> {
    return request<SubscriptionInfo | null>('/billing/status', {
      token: getAccessToken(),
    });
  },
};

