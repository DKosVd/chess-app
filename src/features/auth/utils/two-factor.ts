import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { STR } from '@/ui/strings';


export interface CodeFormValues {
  code: string;
}

export type ResendState = 'idle' | 'sending' | 'sent' | 'error' | 'tooMany';


export function twoFactorError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === HTTP_STATUS.TOO_MANY_REQUESTS) return STR.auth.mfaTooMany;
    if (error.status === HTTP_STATUS.UNAUTHORIZED) return STR.auth.mfaInvalid;
  }
  return STR.auth.errorGeneric;
}
