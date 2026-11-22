import { http, HttpResponse } from 'msw';
import { HTTP_STATUS } from '@/constants';
import { userIdFromBearer } from './auth';
import { UNAUTHORIZED, jsonError } from './helpers';

interface MockReferral {
  code: string;
  kind: 'USER' | 'AMBASSADOR';
  priority: number;
  registeredCount: number;
  qualifiedCount: number;
  ambassadorLinks: {
    id: string;
    ownerUserId: string;
    code: string;
    kind: 'USER' | 'AMBASSADOR';
    priority: number;
    active: boolean;
    label: string | null;
    url: string;
    createdAt: string;
  }[];
}

const referrals = new Map<string, MockReferral>();


export function resetReferralState(): void {
  referrals.clear();
}

function summaryOf(userId: string, origin: string): MockReferral {
  const existing = referrals.get(userId);
  if (existing) {
    return {
      ...existing,
      ambassadorLinks: existing.ambassadorLinks.map((link) => ({
        ...link,
        url: `${origin}/register?ref=${link.code}`,
      })),
    };
  }
  const code = `PLAY-${userId.slice(0, 6).toUpperCase()}`;
  const created = {
    code,
    kind: 'USER' as const,
    priority: 0,
    registeredCount: 0,
    qualifiedCount: 0,
    ambassadorLinks: [],
  };
  referrals.set(userId, created);
  return created;
}

function urlOf(code: string, origin: string): string {
  return `${origin}/register?ref=${code}`;
}


export const referralsHandlers = [
  http.get('/api/v1/referrals/me', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const summary = summaryOf(userId, new URL(request.url).origin);
    return HttpResponse.json({ ...summary, url: urlOf(summary.code, new URL(request.url).origin) });
  }),

  http.post('/api/v1/referrals/claim', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as { code?: string };
    const code = (body.code ?? '').trim();
    if (!code) return jsonError(HTTP_STATUS.BAD_REQUEST, 'Invalid or self-referral code');
    const own = summaryOf(userId, new URL(request.url).origin);
    if (code === own.code) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Invalid or self-referral code');
    }
    return HttpResponse.json({
      ...own,
      url: urlOf(own.code, new URL(request.url).origin),
    });
  }),
];
