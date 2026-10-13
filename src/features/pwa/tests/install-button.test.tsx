import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { STR } from '@/ui/strings';
import { InstallButton } from '@/features/pwa/components/install-button';



type PromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};


function fireBeforeInstall(prompt = vi.fn(async () => {})) {
  const event = new Event('beforeinstallprompt') as PromptEvent;
  event.prompt = prompt;
  event.userChoice = Promise.resolve({ outcome: 'accepted' });
  act(() => {
    window.dispatchEvent(event);
  });
  return prompt;
}

describe('Кнопка установки приложения', () => {
  it('скрыта, пока браузер не предложил установку', () => {
    render(<InstallButton />);

    expect(screen.queryByRole('button', { name: STR.pwa.install })).toBeNull();
  });

  it('появляется после beforeinstallprompt и запускает установку', async () => {
    const user = userEvent.setup();
    render(<InstallButton />);

    const prompt = fireBeforeInstall();
    await user.click(await screen.findByRole('button', { name: STR.pwa.install }));

    expect(prompt).toHaveBeenCalledTimes(1);
  });

  it('после установки исчезает', async () => {
    render(<InstallButton />);
    fireBeforeInstall();
    await screen.findByRole('button', { name: STR.pwa.install });

    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });

    expect(screen.queryByRole('button', { name: STR.pwa.install })).toBeNull();
  });
});
