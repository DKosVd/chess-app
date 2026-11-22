import { request } from '@/lib/api';

export type ReferralLinkKind = 'USER' | 'AMBASSADOR';
export type ReferralStatus = 'REGISTERED' | 'QUALIFIED' | 'CANCELLED';

export interface ReferralLink {
  id: string;
  ownerUserId: string;
  code: string;
  kind: ReferralLinkKind;
  priority: number;
  active: boolean;
  label?: string | null;
  url: string;
  createdAt: string;
}

export interface ReferralSummary {
  code: string;
  url: string;
  kind: ReferralLinkKind;
  priority: number;
  registeredCount: number;
  qualifiedCount: number;
  ambassadorLinks: ReferralLink[];
}

export interface ReferralClaimResult {
  code: string;
  url: string;
  kind: ReferralLinkKind;
  priority: number;
  registeredCount: number;
  qualifiedCount: number;
  ambassadorLinks: ReferralLink[];
}


export const referralsApi = {
  async me(): Promise<ReferralSummary> {
    return request<ReferralSummary>('/referrals/me');
  },

  async claim(code: string): Promise<ReferralClaimResult> {
    return request<ReferralClaimResult>('/referrals/claim', {
      method: 'POST',
      body: { code },
    });
  },
};
