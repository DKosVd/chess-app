import { http, HttpResponse } from 'msw';
import type { Tier } from '@/api/auth';
import { ApiError } from '@/lib/api';
import { billingStatus, confirmLite, startTrial } from '@/mocks/state/billing';
import { UNAUTHORIZED, jsonError } from './helpers';
import { setMockTier, userIdFromBearer } from './auth';


export const billingHandlers = [
  http.post('/api/v1/billing/trial', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as { paymentMethodToken?: string };
    try {
      const info = startTrial(userId, body.paymentMethodToken ?? '');
      
      setMockTier(userId, 'LITE' as Tier);
      return HttpResponse.json(info);
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.post('/api/v1/billing/confirm-lite', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(confirmLite(userId));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.get('/api/v1/billing/status', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(billingStatus(userId));
  }),
];
