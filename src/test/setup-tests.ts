import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { usePaidGateStore } from '@/features/access/hooks/paid-gate-store';
import { useEvalCacheStore } from '@/features/analysis/utils/eval-cache';
import { useBoardAppearanceStore } from '@/features/board-prefs/hooks/appearance-store';
import { useSubscriptionStore } from '@/features/billing/hooks/subscription-store';
import { useBoardSizeStore } from '@/features/board/utils/board-size';
import { resetBoardSounds } from '@/features/board/utils/sound';
import { readStoredBoardSound, useBoardSoundStore } from '@/features/board/hooks/sound-store';
import { useCookieConsentStore } from '@/features/cookie-consent/hooks/cookie-consent-store';
import { useOnboardingStatusStore } from '@/features/onboarding/hooks/onboarding-status';
import { useFightStore } from '@/features/playground/hooks/fight-store';
import { resetGamificationToastStore } from '@/features/gamification/hooks/toast-store';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import {
  readStoredPuzzleAutoNext,
  usePuzzleAutoNextStore,
} from '@/features/puzzles/hooks/puzzle-auto-next-store';
import { SIDEBAR_DEFAULT_OPEN } from '@/features/shell/utils/sidebar-mode';
import { useSidebarStore } from '@/features/shell/hooks/sidebar-store';
import { THEME_ATTR } from '@/features/theme/utils/theme-mode';
import { useThemeStore } from '@/features/theme/hooks/theme-store';
import { handlers } from '@/mocks/handlers';
import { resetMockState } from '@/mocks/reset';




configure({ asyncUtilTimeout: 5000 });


class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;


const TEST_SQUARE_SIZE_PX = 80;
Element.prototype.getBoundingClientRect = function getBoundingClientRect(): DOMRect {
  return {
    x: 0,
    y: 0,
    width: TEST_SQUARE_SIZE_PX,
    height: TEST_SQUARE_SIZE_PX,
    top: 0,
    left: 0,
    right: TEST_SQUARE_SIZE_PX,
    bottom: TEST_SQUARE_SIZE_PX,
    toJSON: () => ({}),
  } as DOMRect;
};


HTMLMediaElement.prototype.play = () => Promise.resolve();
HTMLMediaElement.prototype.pause = () => {};


Element.prototype.scrollIntoView ??= () => {};


export const server = setupServer(...handlers);

beforeAll(() => {
  
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  
  resetMockState();
  resetGamificationToastStore();
  
  
  
  
  useBoardAppearanceStore.setState({ appearance: {} });
  localStorage.clear();
  
  
  
  useBoardSoundStore.setState({ enabled: readStoredBoardSound() });
  
  
  
  resetBoardSounds();
  
  
  
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0]?.trim();
    if (name) document.cookie = `${name}=; Path=/; Max-Age=0`;
  }
  useAuthStore.setState({ status: 'loading', user: null });
  useProfileStore.setState({ profile: null });
  
  
  
  usePaidGateStore.setState({ feature: null });
  
  useSubscriptionStore.setState({ userId: null, subscription: null });
  useOnboardingStatusStore.setState({ completedUserIds: [] });
  useEvalCacheStore.setState({ evals: new Map() });
  
  
  useFightStore.setState({ fight: null });
  
  
  useBoardSizeStore.setState({ size: null });
  
  
  
  usePuzzleAutoNextStore.setState({ autoNext: readStoredPuzzleAutoNext() });
  
  
  useCookieConsentStore.setState({ record: null, open: false });
  
  
  
  document.head
    .querySelectorAll('meta[name="robots"], meta[name="description"], link[rel="canonical"]')
    .forEach((node) => node.remove());
  
  
  useThemeStore.setState({ choice: 'system' });
  document.documentElement.removeAttribute(THEME_ATTR);
  
  
  
  
  useSidebarStore.setState({ open: SIDEBAR_DEFAULT_OPEN });
});

afterAll(() => {
  server.close();
});
