import { request } from '@/lib/api';




export type BillingPlanTier = 'LITE' | 'PRO';


export interface BillingPlan {
  tier: BillingPlanTier;
  title: string;
  
  price: number;
}


export interface BillingPlanList {
  items: BillingPlan[];
}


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
  
  async plans(): Promise<BillingPlanList> {
    return request<BillingPlanList>('/billing/plans');
  },

  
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
