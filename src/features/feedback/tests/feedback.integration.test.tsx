import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';

describe('Обратная связь', () => {
  it('предлагает все типы сообщений контракта', async () => {
    await renderApp(ROUTES.feedback);
    const select = await screen.findByRole('combobox', { name: STR.feedback.typeLabel });

    for (const label of [
      STR.feedback.types.payment,
      STR.feedback.types.critical,
      STR.feedback.types.bug,
      STR.feedback.types.suggestion,
      STR.feedback.types.complaint,
      STR.feedback.types.other,
    ]) {
      expect(within(select).getByRole('option', { name: label })).toBeInTheDocument();
    }
  });
  it('отправляет сообщение и говорит спасибо', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.feedback);

    await user.type(
      await screen.findByLabelText(STR.feedback.messageLabel),
      'Хочу больше задач по эндшпилю.',
    );
    await user.click(
      screen.getByRole('checkbox', { name: /Я даю согласие на обработку персональных данных/ }),
    );
    await user.click(screen.getByRole('button', { name: STR.feedback.submit }));

    expect(await screen.findByText(STR.feedback.sent)).toBeInTheDocument();
  });

  it('без согласия на обработку данных сообщение не уходит', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.feedback);

    await user.type(await screen.findByLabelText(STR.feedback.messageLabel), 'Тест согласия.');
    await user.click(screen.getByRole('button', { name: STR.feedback.submit }));

    expect(await screen.findByText(STR.feedback.errorConsent)).toBeInTheDocument();
    expect(screen.queryByText(STR.feedback.sent)).not.toBeInTheDocument();
  });

  it('слишком короткое сообщение не уходит', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.feedback);

    await user.type(await screen.findByLabelText(STR.feedback.messageLabel), 'ok');
    await user.click(screen.getByRole('button', { name: STR.feedback.submit }));

    expect(await screen.findByText(STR.feedback.errorMessage)).toBeInTheDocument();
  });
});
