import { beforeEach, describe, expect, it } from 'vitest';
import {
  markOnboardingDone,
  useOnboardingStatusStore,
} from '@/features/onboarding/hooks/onboarding-status';



describe('Онбординг: признак «пройден»', () => {
  beforeEach(() => {
    useOnboardingStatusStore.setState({ completedUserIds: [] });
  });

  it('повторная отметка того же пользователя не плодит записи', () => {
    
    markOnboardingDone('user-1');
    markOnboardingDone('user-1');

    
    expect(useOnboardingStatusStore.getState().completedUserIds).toEqual(['user-1']);
  });

  it('отметки разных пользователей живут рядом', () => {
    
    markOnboardingDone('user-1');
    markOnboardingDone('user-2');

    
    expect(useOnboardingStatusStore.getState().completedUserIds).toEqual(['user-1', 'user-2']);
  });
});
