import { http, HttpResponse } from 'msw';
import { ApiError } from '@/lib/api';
import {
  diagnosticResultOr404,
  skipDiagnostic,
  startDiagnosticSession,
} from '@/mocks/state/diagnostic';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';


export const diagnosticHandlers = [
  http.post('/api/v1/diagnostic/start', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(startDiagnosticSession(userId));
  }),

  http.post('/api/v1/diagnostic/skip', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(skipDiagnostic(userId));
  }),

  http.get('/api/v1/diagnostic/result', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    try {
      return HttpResponse.json(diagnosticResultOr404(userId));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),
];
