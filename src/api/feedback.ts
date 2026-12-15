import { request } from '@/lib/api';

export type FeedbackType = 'PAYMENT' | 'CRITICAL' | 'BUG' | 'SUGGESTION' | 'COMPLAINT' | 'OTHER';
export type FeedbackStatus = 'SENT' | 'FAILED' | 'SKIPPED';

export interface FeedbackInput {
  type: FeedbackType;
  message: string;
  contact?: string | null;
  
  personalDataConsent: boolean;
  
  consentRevision?: string;
}

export interface FeedbackResponse {
  id: string;
  status: FeedbackStatus;
}


export const feedbackApi = {
  
  async create(input: FeedbackInput): Promise<FeedbackResponse> {
    return request<FeedbackResponse>('/feedback', { method: 'POST', body: input });
  },
};
