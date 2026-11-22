import { http, HttpResponse } from 'msw';
import { HTTP_STATUS } from '@/constants';
import { userIdFromBearer } from './auth';
import { UNAUTHORIZED, jsonError } from './helpers';

const redeemed = new Map<string, Set<string>>();


export function resetPromoState(): void {
  redeemed.clear();
}

function quoteOf(code: string) {
  const normalized = code.trim().toUpperCase();
  if (normalized === 'SM10') {
    return {
      valid: true,
      type: 'PERCENT_DISCOUNT' as const,
      discountCents: 0,
      days: 0,
      finalAmountCents: 0,
    };
  }
  if (normalized === 'FREE7') {
    return {
      valid: true,
      type: 'FREE_DAYS' as const,
      discountCents: 0,
      days: 7,
      finalAmountCents: 0,
    };
  }
  return {
    valid: false,
    reason: 'Такого промокода нет или он уже не действует.',
    discountCents: 0,
    days: 0,
    finalAmountCents: null,
  };
}


export const promoHandlers = [
  http.post('/api/v1/billing/promo-codes/validate', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as { code?: string };
    return HttpResponse.json(quoteOf(body.code ?? ''));
  }),

  http.post('/api/v1/billing/promo-codes/redeem', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as { code?: string };
    const code = (body.code ?? '').trim().toUpperCase();
    const quote = quoteOf(code);
    if (!quote.valid) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, quote.reason ?? 'Invalid promo code');
    }
    const used = redeemed.get(userId) ?? new Set<string>();
    if (used.has(code)) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Promo code already used');
    }
    used.add(code);
    redeemed.set(userId, used);
    return HttpResponse.json({ ...quote, code, id: null, createdAt: new Date().toISOString() });
  }),
];
