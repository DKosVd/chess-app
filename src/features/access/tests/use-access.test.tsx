import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProfileResponse } from '@/api/profile';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import type { Subs } from '@/features/access/utils/access';
import { useAccess } from '@/features/access/hooks/use-access';




const subsMock = vi.hoisted(() => ({ value: { active: true, plan: null } as Subs }));
vi.mock('@/features/access/hooks/use-subs', () => ({ useSubs: () => subsMock.value }));

function profileWith(tier: ProfileResponse['tier']): ProfileResponse {
  return { tier } as ProfileResponse;
}

describe('Доступ: хук useAccess', () => {
  beforeEach(() => {
    subsMock.value = { active: true, plan: null };
    useProfileStore.setState({ profile: null, status: 'loading' });
  });

  afterEach(() => {
    useProfileStore.setState({ profile: null, status: 'loading' });
  });

  it('пока профиль не поднят — статус loading, доступа нет ни к чему', () => {
    
    const { result } = renderHook(() => useAccess());

    
    expect(result.current.status).toBe('loading');
    expect(result.current.tier).toBeNull();
    expect(result.current.canAccess('review')).toBe(false);
  });

  it('ошибка профиля — это error, а не «нет прав»', () => {
    
    useProfileStore.setState({ profile: null, status: 'error' });

    
    const { result } = renderHook(() => useAccess());

    
    expect(result.current.status).toBe('error');
  });

  it('LITE видит платные фичи, FREE — нет; лимиты у них разные', () => {
    
    useProfileStore.setState({ profile: profileWith('LITE'), status: 'ready' });

    
    const { result, rerender } = renderHook(() => useAccess());

    
    expect(result.current.canAccess('review')).toBe(true);
    expect(result.current.canSeePremium(true)).toBe(true);
    expect(result.current.limit('catalogIdeas')).toBe(Number.POSITIVE_INFINITY);
    expect(result.current.plan).toMatchObject({ isLite: true, paidActive: true });

    
    useProfileStore.setState({ profile: profileWith('FREE'), status: 'ready' });
    rerender();

    
    expect(result.current.canAccess('review')).toBe(false);
    expect(result.current.canSeePremium(true)).toBe(false);
    expect(result.current.limit('catalogIdeas')).toBe(3);
  });

  it('истёкшая подписка закрывает платное, даже если тир ещё LITE', () => {
    
    useProfileStore.setState({ profile: profileWith('LITE'), status: 'ready' });
    subsMock.value = { active: false, plan: null };

    
    const { result } = renderHook(() => useAccess());

    
    expect(result.current.tier).toBe('LITE');
    expect(result.current.plan.paidActive).toBe(false);
    expect(result.current.canAccess('review')).toBe(false);
    expect(result.current.canSeePremium(true)).toBe(false);
    expect(result.current.limit('catalogIdeas')).toBe(3);
  });
});
