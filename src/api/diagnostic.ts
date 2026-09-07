import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';
import type { Session } from '@/api/session';




export interface DiagnosticResult {
  trainingRating: number;
  groupCode: string;
  
  strengths: string[];
  
  growthAreas: string[];
  calibrationProgress: string;
}

export const diagnosticApi = {
  
  async start(): Promise<Session> {
    return request<Session>('/diagnostic/start', {
      method: 'POST',
      token: getAccessToken(),
    });
  },

  
  async skip(): Promise<DiagnosticResult> {
    return request<DiagnosticResult>('/diagnostic/skip', {
      method: 'POST',
      token: getAccessToken(),
    });
  },

  
  async result(): Promise<DiagnosticResult> {
    return request<DiagnosticResult>('/diagnostic/result', {
      token: getAccessToken(),
    });
  },
};
