import { http, HttpResponse } from 'msw';
import type { Tier } from '@/api/auth';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { BILLING_PLANS } from '@/mocks/data/billing';
import { confirmLite, startTrial } from '@/mocks/state/billing';
import { UNAUTHORIZED, jsonError } from './helpers';
import { effectiveMockTier, seedTierOf, setMockTier, userIdFromBearer } from './auth';


export const billingHandlers = [
  
  http.get('/api/v1/billing/plans', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const tier = effectiveMockTier(userId, seedTierOf(userId) ?? 'FREE');
    return HttpResponse.json({ items: tier === 'PRO' ? [] : BILLING_PLANS });
  }),

  http.post('/api/v1/billing/trial', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as {
      paymentMethodToken?: string;
      offerAccepted?: boolean;
      personalDataConsent?: boolean;
    };
    
    if (body.offerAccepted !== true || body.personalDataConsent !== true) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Offer and consent are required');
    }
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
];
