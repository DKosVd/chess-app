import { HttpResponse } from 'msw';
import { HTTP_STATUS } from '@/constants';


export function jsonError(status: number, detail: string) {
  return HttpResponse.json({ detail }, { status });
}

export const UNAUTHORIZED = () => jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
