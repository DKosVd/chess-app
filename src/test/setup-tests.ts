import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { useAuthStore } from '@/features/auth/auth-store';
import { useProfileStore } from '@/features/profile/profile-store';
import { handlers } from '@/mocks/handlers';
import { resetMockState } from '@/mocks/reset';




class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;


export const server = setupServer(...handlers);

beforeAll(() => {
  
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  
  resetMockState();
  localStorage.clear();
  useAuthStore.setState({ status: 'loading', user: null });
  useProfileStore.setState({ profile: null });
});

afterAll(() => {
  server.close();
});
