import { request } from '@/lib/api';

export type PromoType = 'PERCENT_DISCOUNT' | 'FIXED_DISCOUNT' | 'FREE_DAYS' | 'TRIAL_EXTENSION';
export type PromoTarget = 'SUBSCRIPTION' | 'COURSE' | 'ALL';

export interface PromoValidateInput {
  code: string;
  target: PromoTarget;
  planTier?: 'FREE' | 'LITE' | 'PRO' | 'EXCLUSIVE' | null;
  courseId?: string | null;
  amountCents?: number;
}

export interface PromoQuote {
  valid: boolean;
  reason?: string | null;
  type?: PromoType | null;
  discountCents: number;
  days: number;
  finalAmountCents?: number | null;
  tier?: string | null;
}

export interface PromoRedemption extends PromoQuote {
  code: string;
  id?: string | null;
  createdAt?: string | null;
}


export const promoApi = {
  async validate(input: PromoValidateInput): Promise<PromoQuote> {
    return request<PromoQuote>('/billing/promo-codes/validate', {
      method: 'POST',
      body: input,
    });
  },

  async redeem(input: PromoValidateInput): Promise<PromoRedemption> {
    return request<PromoRedemption>('/billing/promo-codes/redeem', {
      method: 'POST',
      body: input,
    });
  },
};
