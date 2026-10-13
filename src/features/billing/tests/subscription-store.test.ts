import { beforeEach, describe, expect, it } from 'vitest';
import type { SubscriptionInfo } from '@/api/billing';
import { useSubscriptionStore } from '@/features/billing/hooks/subscription-store';



const TRIAL: SubscriptionInfo = {
  status: 'TRIALING',
  tier: 'LITE',
  trialEndsAt: '2026-09-20T00:00:00.000Z',
};

const store = useSubscriptionStore;

beforeEach(() => {
  store.setState({ userId: null, subscription: null });
});

describe('Статус подписки: память сессии', () => {
  it('запоминает статус, который подтвердил сервер', () => {
    
    store.getState().grant('user-a', TRIAL);

    
    expect(store.getState().subscription).toEqual(TRIAL);
    expect(store.getState().userId).toBe('user-a');
  });

  it('не отдаёт чужой статус новому пользователю', () => {
    
    store.getState().grant('user-a', TRIAL);

    
    store.getState().attachUser('user-b');

    
    expect(store.getState().subscription).toBeNull();
  });

  it('повторный вход того же пользователя не теряет статус сессии', () => {
    
    store.getState().grant('user-a', TRIAL);

    
    store.getState().attachUser('user-a');

    
    expect(store.getState().subscription).toEqual(TRIAL);
  });

  it('выход очищает статус', () => {
    
    store.getState().grant('user-a', TRIAL);

    
    store.getState().clear();

    
    expect(store.getState().subscription).toBeNull();
    expect(store.getState().userId).toBeNull();
  });
});
