import type { IconWeight } from '@phosphor-icons/react';



export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


export const SITE_ORIGIN = 'https://www.strong-moves.ru';


export const PASSWORD_MIN = 8;


export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  GONE: 410,
  TOO_MANY_REQUESTS: 429,
} as const;


export const ROOT_SERVER_ERROR = 'root.serverError';


export const BILLING_TRIAL_TOKEN = 'tok_sandbox_123';


export const IS_MOCKS = import.meta.env.VITE_USE_MOCKS === '1';


export const BILLING_TRIAL_DAYS = 7;


export const ICON_WEIGHT: IconWeight = 'bold';
