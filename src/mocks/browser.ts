
import { setupWorker } from 'msw/browser';
import { SEED_USERS } from './data/users';
import { setDefaultMockSession } from './handlers/auth';
import { handlers } from './handlers';


const DEFAULT_DESIGN_EMAIL = 'lite@chess.local';

const designUser =
  SEED_USERS.find(
    (user) => user.email === (import.meta.env.VITE_MOCK_USER ?? DEFAULT_DESIGN_EMAIL),
  ) ?? SEED_USERS[0];

setDefaultMockSession(designUser.id);

export const worker = setupWorker(...handlers);
