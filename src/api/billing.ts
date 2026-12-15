import { request } from '@/lib/api';




export type BillingStatus = 'TRIALING' | 'ACTIVE';


export interface SubscriptionInfo {
  status: BillingStatus;
  tier: 'LITE';
  
  trialEndsAt: string | null;
}


export interface CheckoutConsentsInput {
  
  offerAccepted: boolean;
  
  personalDataConsent: boolean;
  
  consentRevision?: string;
}

export const billingApi = {
  
  async trial(
    paymentMethodToken: string,
    consents: CheckoutConsentsInput,
  ): Promise<SubscriptionInfo> {
    return request<SubscriptionInfo>('/billing/trial', {
      method: 'POST',
      body: { paymentMethodToken, ...consents },
    });
  },

  
  async confirmLite(): Promise<SubscriptionInfo> {
    return request<SubscriptionInfo>('/billing/confirm-lite', {
      method: 'POST',
    });
  },
};
