import { http, HttpResponse } from 'msw';
import { HTTP_STATUS } from '@/constants';
import { uuid } from '@/mocks/uuid';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';


const FEEDBACK_TYPES = new Set(['PAYMENT', 'CRITICAL', 'BUG', 'SUGGESTION', 'COMPLAINT', 'OTHER']);


export const feedbackHandlers = [
  http.post('/api/v1/feedback', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as {
      type?: string;
      message?: string;
      contact?: string | null;
      personalDataConsent?: boolean;
    };
    const message = (body.message ?? '').trim();
    if (!FEEDBACK_TYPES.has(String(body.type ?? ''))) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Invalid request');
    }
    
    
    if (body.personalDataConsent !== true) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Personal data consent is required');
    }
    if (message.length < 3 || message.length > 3500) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Invalid request');
    }
    if (message.toLowerCase().includes('rate-limit')) {
      return jsonError(HTTP_STATUS.TOO_MANY_REQUESTS, 'Rate limit exceeded');
    }
    return HttpResponse.json({ id: uuid(), status: 'SENT' }, { status: 202 });
  }),
];
