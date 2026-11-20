import { HttpResponse } from 'msw';
import { HTTP_STATUS } from '@/constants';


export function jsonError(status: number, detail: string, code?: string) {
  return HttpResponse.json({ detail, ...(code ? { code } : {}) }, { status });
}

export const UNAUTHORIZED = () => jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
