import type { HttpHandler } from 'msw';
import { authHandlers } from './handlers/auth';
import { lightHandlers } from './handlers/light';


export const handlers: HttpHandler[] = [...authHandlers, ...lightHandlers];
