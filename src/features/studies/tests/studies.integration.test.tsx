import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { playMove } from '@/test/board';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

const TITLE = 'Сицилианская защита';


async function createStudy() {
  const user = userEvent.setup();
  const view = await renderApp(ROUTES.studyNew);
  await user.type(await screen.findByLabelText(STR.studies.form.title), TITLE);
  await user.type(
    await screen.findByLabelText(STR.studies.form.description),
    'Разбор ключевых линий',
  );
  fireEvent.change(await screen.findByLabelText(STR.studies.form.pgn), {
    target: { value: '1. e4 c5 2. Nf3 d6 3. d4 cxd4' },
  });
  await user.click(screen.getByRole('button', { name: STR.studies.form.submitCreate }));

  await waitFor(() => expect(window.location.pathname).toMatch(/^\/studies\/[A-Za-z0-9]{8}$/));
  const id = window.location.pathname.split('/').at(-1);
  if (!id) throw new Error('id студии не появился в адресе');
  return { id, user, view };
}

describe('Студии: создание, просмотр и доступ', () => {
  it('создаёт студию и показывает её в списке и на доске', async () => {
    const { id, view } = await createStudy();

    expect(window.location.pathname).toBe(`/studies/${id}`);
    expect(await screen.findByRole('heading', { name: TITLE })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.studies.view.download })).toBeInTheDocument();
    expect(screen.getAllByText('e4').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: STR.studies.view.share })).toBeInTheDocument();
    view.unmount();

    await renderApp(ROUTES.studies);
    const card = await screen.findByRole('link', { name: new RegExp(TITLE) });
    expect(within(card).getByText('Разбор ключевых линий')).toBeInTheDocument();
  });

  it('ход на доске печатается в PGN и уходит в студию', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.studyNew);
    const pgnField = (await screen.findByLabelText(STR.studies.form.pgn)) as HTMLTextAreaElement;
    expect(pgnField.value).toBe('');

    
    playMove('e2', 'e4');

    
    await waitFor(() => expect(pgnField.value).toContain('e4'));

    
    await user.type(screen.getByLabelText(STR.studies.form.title), 'Партия с доски');
    await user.click(screen.getByRole('button', { name: STR.studies.form.submitCreate }));

    
    await waitFor(() => expect(window.location.pathname).toMatch(/^\/studies\/[A-Za-z0-9]{8}$/));
    expect(await screen.findByRole('heading', { name: 'Партия с доски' })).toBeInTheDocument();
    expect(screen.getAllByText('e4').length).toBeGreaterThan(0);
  });

  it('правка PGN пересобирает доску', async () => {
    
    await renderApp(ROUTES.studyNew);
    const pgnField = (await screen.findByLabelText(STR.studies.form.pgn)) as HTMLTextAreaElement;

    
    fireEvent.change(pgnField, { target: { value: '1. d4 d5' } });

    
    expect(await screen.findByText('d4')).toBeInTheDocument();
    expect(screen.getByText('d5')).toBeInTheDocument();
  });

  it('редактирует название и возвращается на студию', async () => {
    const { id, user, view } = await createStudy();
    const nextTitle = 'Сицилианка: новая линия';

    await user.click(await screen.findByRole('link', { name: STR.studies.view.edit }));
    await waitFor(() => expect(window.location.pathname).toBe(`/studies/${id}/edit`));
    const titleField = await screen.findByLabelText(STR.studies.form.title);
    await user.clear(titleField);
    await user.type(titleField, nextTitle);
    await user.click(screen.getByRole('button', { name: STR.studies.form.submitSave }));

    await waitFor(() => expect(window.location.pathname).toBe(`/studies/${id}`));
    expect(await screen.findByRole('heading', { name: nextTitle })).toBeInTheDocument();
    view.unmount();
  });

  it('удаляет студию и уводит к списку', async () => {
    const { user, view } = await createStudy();

    await user.click(await screen.findByRole('button', { name: STR.studies.view.delete }));
    await user.click(await screen.findByRole('button', { name: STR.studies.view.deleteConfirm }));

    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.studies));
    expect(await screen.findByText(STR.studies.emptyOwnedTitle)).toBeInTheDocument();
    view.unmount();
  });

  it('ссылка добавляет участника, а владелец может удалить его', async () => {
    const { id, user, view } = await createStudy();

    await user.click(screen.getByRole('button', { name: STR.studies.view.share }));
    await user.click(await screen.findByRole('button', { name: STR.studies.share.create }));
    const shareLink = await screen.findByRole('link', { name: /\/s\// });
    const joinPath = new URL(shareLink.getAttribute('href') ?? '', window.location.origin).pathname;
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: STR.studies.share.close }));
    view.unmount();

    const free = await renderApp(joinPath, { as: 'free' });
    await waitFor(() => expect(window.location.pathname).toBe(`/studies/${id}`));
    expect(await screen.findByRole('heading', { name: TITLE })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.studies.view.share })).toBeNull();
    expect(screen.getByText(STR.studies.view.readOnly)).toBeInTheDocument();
    free.unmount();

    const shared = await renderApp(`${ROUTES.studies}?scope=shared`, { as: 'free' });
    expect(await screen.findByRole('link', { name: new RegExp(TITLE) })).toBeInTheDocument();
    shared.unmount();

    const owner = await renderApp(`/studies/${id}`, { as: 'lite' });
    await user.click(await screen.findByRole('button', { name: /Участники/ }));
    const memberRow = (await screen.findByText(PERSONAS.free.displayName)).closest('li');
    if (!memberRow) throw new Error('Строка участника не найдена');
    await user.click(within(memberRow).getByRole('button', { name: STR.studies.members.remove }));
    await user.click(
      within(memberRow).getByRole('button', { name: STR.studies.members.removeConfirm }),
    );
    await waitFor(() =>
      expect(screen.getByText(STR.studies.members.removedTitle)).toBeInTheDocument(),
    );
    expect(screen.getByRole('button', { name: STR.studies.members.restore })).toBeInTheDocument();
    owner.unmount();

    await renderApp(`/studies/${id}`, { as: 'free' });
    expect(await screen.findByText(STR.studies.view.notFound)).toBeInTheDocument();
  });
});
