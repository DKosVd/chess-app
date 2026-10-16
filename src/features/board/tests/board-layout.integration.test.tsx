import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { boardActions } from '@/test/board';
import { gameHref, ideaHref } from '@/features/catalog/constants';
import { IDEA_ARCHIVE } from '@/mocks/data/ideas';
import { MASTER_GAMES } from '@/mocks/data/master-games';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { BOARD_EXTRAS_KEY } from '@/features/board/hooks/board-extras-store';
import {
  BOARD_SIZE_KEY,
  BOARD_SIZE_MAX_PX,
  BOARD_SIZE_MIN_PX,
  BOARD_SIZE_MIN_SHARE,
  BOARD_SIZE_STEP_PX,
  readStoredBoardSize,
  useBoardSizeStore,
} from '@/features/board/utils/board-size';



function cell(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Ячейки ${selector} нет в каркасе`);
  return element;
}


function boxWidth(): number | null {
  const width = cell('[data-play-board-box]').style.width;
  return width === '' ? null : Number.parseInt(width, 10);
}

describe('Каркас доски: метаинформация рядом с доской', () => {
  it('в просмотре идеи каталога доска — отдельная ячейка, а заголовок и возврат — слева', async () => {
    
    const idea = IDEA_ARCHIVE.find((item) => item.status === 'PUBLISHED');
    if (!idea) throw new Error('В сидах нет опубликованной идеи');

    
    await renderApp(ideaHref(idea.id), { as: 'lite' });
    const heading = await screen.findByRole('heading', { name: idea.title });

    
    
    const layout = cell('[data-play-layout]');
    const back = cell('[data-play-back]');
    const boardCell = cell('[data-play-board]');
    expect(boardCell.querySelector('[data-board]')).not.toBeNull();
    expect(boardCell).not.toContainElement(heading);
    expect(back).toContainElement(heading);
    expect(back).toContainElement(
      screen.getByRole('link', { name: `← ${STR.catalog.backToCatalog}` }),
    );
    expect(layout).toContainElement(boardCell);
    
    
    expect(back.className).toContain('lg:sticky');
    expect(back.className).toContain('lg:top-4');
  });

  it('в просмотре мастер-партии та же раскладка: заголовок и возврат слева, доска в центре', async () => {
    
    const game = MASTER_GAMES.find((item) => item.status === 'PUBLISHED');
    if (!game) throw new Error('В сидах нет опубликованной мастер-партии');

    
    await renderApp(gameHref(game.id), { as: 'lite' });
    const heading = await screen.findByRole('heading', { name: game.title });

    
    const back = cell('[data-play-back]');
    const boardCell = cell('[data-play-board]');
    expect(boardCell.querySelector('[data-board]')).not.toBeNull();
    expect(boardCell).not.toContainElement(heading);
    expect(back).toContainElement(heading);
    expect(back).toContainElement(
      screen.getByRole('link', { name: `← ${STR.catalog.backToCatalog}` }),
    );
  });

  it('на странице настроек доска — отдельный столбец, а заголовок и настройки — по колонкам', async () => {
    
    await renderApp(ROUTES.settings, { as: 'lite' });
    const heading = await screen.findByRole('heading', { name: STR.settings.title });

    
    const layout = cell('[data-play-layout]');
    const back = cell('[data-play-back]');
    const panel = cell('[data-play-panel]');
    const boardCell = cell('[data-play-board]');
    expect(boardCell.querySelector('[data-board]')).not.toBeNull();
    expect(back).not.toContainElement(boardCell);
    expect(panel).not.toContainElement(boardCell);
    expect(boardCell).not.toContainElement(heading);

    
    
    expect(back).toContainElement(heading);
    expect(boardCell).not.toContainElement(screen.getByText(STR.settings.themeTitle));
    expect(panel).toContainElement(screen.getByText(STR.settings.themeTitle));
    expect(layout).toContainElement(screen.getByText(STR.settings.themeTitle));
  });

  it('заголовок разбора — в левой колонке, а подсказки о ходе на разборе нет', async () => {
    
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    const heading = await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    const layout = cell('[data-play-layout]');
    const back = cell('[data-play-back]');
    expect(layout).toContainElement(back);

    
    
    expect(back).toContainElement(heading);

    
    
    
    expect(screen.queryByText(STR.board.turnWhite)).toBeNull();
    expect(screen.queryByText(STR.board.turnBlack)).toBeNull();
    expect(document.querySelector('[data-play-meta]')).toBeNull();

    
    const boardCell = cell('[data-play-board]');
    expect(back).not.toContainElement(boardCell);
    expect(layout).toContainElement(boardCell);
  });

  it('правая колонка начинается с верха доски: панель не ждёт пустого ряда', async () => {
    
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    
    
    
    
    const panel = cell('[data-play-panel]');
    const column = panel.parentElement as HTMLElement;
    expect(column).not.toBeNull();
    expect(column.className).toContain('lg:row-span-2');
    expect(column.className).toContain('lg:row-start-1');
    expect(panel.className).not.toContain('lg:row-start-2');
    expect(cell('[data-play-board]').className).toContain('lg:row-start-1');
  });

  it('подсказка о ходе и панель — одна колонка, а не две ячейки', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);
    await user.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    
    const hint = cell('[data-play-meta]');
    const panel = cell('[data-play-panel]');
    expect(hint.parentElement).toBe(panel.parentElement);
    expect(hint.className).not.toContain('lg:row-start-1');
  });

  it('доска носит имя и описывает позицию словами', async () => {
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    const board = screen.getByRole('group', { name: STR.board.boardAria });
    
    
    expect(board).toHaveAccessibleDescription(new RegExp(STR.board.turnWhite));
  });

  it('действия доски стоят в панели ходов, а не в колонке заголовка', async () => {
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    
    const panel = cell('[data-play-panel]');
    const back = cell('[data-play-back]');
    expect(panel).toContainElement(boardActions());
    expect(back).not.toContainElement(boardActions());
    expect(
      within(boardActions()).getByRole('button', { name: STR.board.sound }),
    ).toBeInTheDocument();
  });

  it('в ряду действий есть переворот и звук, а пути к внешнему виду нет', async () => {
    
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);
    await user.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    const row = boardActions();

    
    expect(within(row).getByRole('button', { name: STR.board.flipAction })).toBeInTheDocument();

    
    expect(within(row).getByRole('button', { name: STR.board.sound })).toBeInTheDocument();

    
    
    expect(within(row).queryByRole('button', { name: STR.gameHistory.viewLabel })).toBeNull();

    
    
    expect(within(row).queryByRole('link')).toBeNull();
  });

  it('кнопка вида списка в ряду действий переключает список и запоминается', async () => {
    
    await renderApp(gameHref(MASTER_GAMES[0]!.id), { as: 'lite' });
    await screen.findByRole('list', { name: STR.gameHistory.title });
    const button = within(boardActions()).getByRole('button', {
      name: STR.gameHistory.viewLabel,
    });
    const list = () => document.querySelector('[data-move-list] ol');

    
    expect(list()).toHaveClass('flex-col');
    expect(button).toHaveAttribute('aria-pressed', 'false');

    
    await userEvent.click(button);

    
    expect(list()).not.toHaveClass('flex-col');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBe('{"listView":"inline"}');
    
    expect(list()?.textContent?.trim()).toMatch(/^1\. \S+ \S+/);
  });

  it('на прогоне челленджа шапка страницы и сам пазл уходят в колонки каркаса', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);
    await user.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    
    const back = cell('[data-play-back]');
    const heading = await screen.findByRole('heading', {
      name: STR.challenge.title,
      level: 1,
    });
    expect(back).toContainElement(heading);
    expect(back).toContainElement(screen.getByText(STR.challenge.lead));

    
    expect(screen.getAllByRole('heading', { name: STR.challenge.title })).toHaveLength(1);
    const boardCell = cell('[data-play-board]');
    expect(boardCell).not.toContainElement(heading);
  });

  it('на разборе под доской ничего не остаётся: ввод позиции — в правой колонке', async () => {
    
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });

    const back = cell('[data-play-back]');
    const panel = cell('[data-play-panel]');
    const boardCell = cell('[data-play-board]');
    const positionCard = screen.getByRole('button', { name: STR.analysisBoard.positionTitle });

    
    expect(panel).toContainElement(positionCard);
    expect(panel).toContainElement(boardActions());
    expect(back).not.toContainElement(boardActions());

    
    expect(boardCell.querySelector('[data-board]')).not.toBeNull();
    expect(boardCell).not.toContainElement(positionCard);
    expect(boardCell.querySelector('input')).toBeNull();
    expect(boardCell.querySelector('textarea')).toBeNull();
  });

  it('разбор, оценка игры и редактор — одна и та же пара «доска + панель»', async () => {
    
    
    const columnsOf = (app: HTMLElement): string | undefined =>
      [...(app.querySelector<HTMLElement>('[data-play-layout]')?.classList ?? [])].find((name) =>
        name.startsWith('lg:grid-cols-['),
      );
    
    const boardCapOf = (app: HTMLElement): string | undefined =>
      app
        .querySelector<HTMLElement>('[data-play-board]')
        ?.className.split(' ')
        .find((name) => name.startsWith('max-w-['));
    
    const waitForLayout = (app: HTMLElement) =>
      waitFor(() => expect(app.querySelector('[data-play-layout]')).not.toBeNull());

    
    const { container: analysisApp } = await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });
    await waitForLayout(analysisApp);
    const analysis = columnsOf(analysisApp);
    const analysisBoard = boardCapOf(analysisApp);

    
    
    
    const { container: reviewApp } = await renderApp(ROUTES.gameReview);
    await screen.findByText(STR.gameReview.partyTitle);
    await waitForLayout(reviewApp);
    const review = columnsOf(reviewApp);

    
    
    
    const { container: editorApp } = await renderApp(ROUTES.editor);
    await screen.findByRole('heading', { name: STR.editor.title });
    await waitForLayout(editorApp);
    const editor = columnsOf(editorApp);

    
    
    
    
    for (const [surface, columns] of [
      ['разбор', analysis],
      ['оценка игры', review],
      ['редактор', editor],
    ] as const) {
      expect(columns, `потолок доски ${surface}`).toContain('max(420px,calc(100dvh_-_3rem))');
      
      
      expect(columns?.endsWith('_minmax(22rem,26rem)]'), `панель ${surface}`).toBe(true);
    }

    
    expect(review).toBe(analysis);
    expect(editor).toContain('minmax(4.5rem,5rem)_');
    
    
    
    expect(analysis).toContain('calc(100%_-_36rem)');
    expect(analysis).toContain('11rem_');
    expect(boardCapOf(reviewApp)).toBe(analysisBoard);
    expect(boardCapOf(editorApp)).toBe(analysisBoard);

    
    
    
    const toolCell = editorApp.querySelector<HTMLElement>('[data-play-tool]');
    const sideCell = editorApp.querySelector<HTMLElement>('[data-play-meta]');
    expect(toolCell).not.toBeNull();
    expect(sideCell).not.toBeNull();
    expect(
      within(sideCell as HTMLElement).getByRole('heading', { name: STR.editor.title }),
    ).toBeInTheDocument();
    expect(toolCell).not.toContainElement(
      within(editorApp).getByRole('heading', { name: STR.editor.title }),
    );

    
    
    
    
    const tool = editorApp.querySelector<HTMLElement>('[data-play-tool]');
    expect(tool).not.toBeNull();
    const palette = within(tool as HTMLElement).getByRole('group', {
      name: STR.editor.paletteAria,
    });
    expect(within(palette).getAllByRole('button')).toHaveLength(14);
    expect(within(palette).getAllByRole('button', { name: STR.editor.hand })).toHaveLength(1);
    expect(within(palette).getAllByRole('button', { name: STR.editor.trash })).toHaveLength(1);
  });
});

describe('Доска: растягивание за угол', () => {
  it('ячейка доски занимает столбец целиком — от неё берётся максимум тяги', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);
    await user.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    const boardCell = cell('[data-play-board]');

    
    
    
    
    
    
    expect(boardCell.className).toContain('w-full');
    expect(boardCell.className).toContain('max-w-[min(100%,max(420px,calc(100dvh-3rem)))]');
    expect(boardCell).toContainElement(cell('[data-play-board-box]'));
  });

  it('пол доски 420px стоит в потолке ширины и у столбца каркаса', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);
    await user.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    
    
    const layout = document.querySelector<HTMLElement>('[data-play-layout]');
    expect(layout).not.toBeNull();
    const columns = [...(layout?.classList ?? [])].find((name) =>
      name.startsWith('lg:grid-cols-['),
    );
    expect(columns).toContain('max(420px,calc(100dvh_-_3rem))');
    
    
    expect(columns).toContain('11rem');
    expect(columns).toContain('calc(100%_-_36rem)');
  });

  it('ручка тянет размер, клавиши двигают шагом, Home и двойной клик возвращают раскладку', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);
    await user.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    const handle = screen.getByRole('separator', { name: STR.board.resize });
    expect(handle).toHaveAttribute('aria-valuenow', String(BOARD_SIZE_MAX_PX));
    
    
    
    expect(handle.className).toContain('right-1');
    expect(handle.className).toContain('bottom-1');
    expect(handle.className).toContain('lg:-right-2');
    expect(handle.className).toContain('lg:-bottom-2');
    
    expect(boxWidth()).toBeNull();

    
    handle.focus();
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });

    
    expect(boxWidth()).toBe(BOARD_SIZE_MAX_PX - BOARD_SIZE_STEP_PX);

    
    fireEvent.doubleClick(handle);

    
    expect(boxWidth()).toBeNull();

    
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(boxWidth()).toBe(BOARD_SIZE_MAX_PX);
    fireEvent.keyDown(handle, { key: 'Home' });

    
    expect(boxWidth()).toBeNull();
  });

  it('тяга за ручку меняет ширину доски и запоминает выбор на устройстве', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);
    await user.click(await screen.findByRole('button', { name: STR.challenge.start }));
    const handle = screen.getByRole('separator', { name: STR.board.resize });
    
    
    const dragMin = Math.max(
      BOARD_SIZE_MIN_PX,
      Math.round(BOARD_SIZE_MAX_PX * BOARD_SIZE_MIN_SHARE),
    );

    
    fireEvent.pointerDown(handle, { button: 0, clientX: 500 });
    fireEvent.pointerMove(window, { clientX: 100 });

    
    expect(boxWidth()).toBe(dragMin);
    expect(readStoredBoardSize()).toBe(dragMin);

    
    fireEvent.pointerMove(window, { clientX: 2000 });
    expect(boxWidth()).toBe(BOARD_SIZE_MAX_PX);

    
    fireEvent.pointerUp(window);
    fireEvent.pointerMove(window, { clientX: 200 });

    
    expect(boxWidth()).toBe(BOARD_SIZE_MAX_PX);

    
    fireEvent.pointerDown(handle, { button: 2, clientX: 500 });
    fireEvent.pointerMove(window, { clientX: 100 });

    
    expect(boxWidth()).toBe(BOARD_SIZE_MAX_PX);
  });

  it('размер доски — настройка устройства: пишется в localStorage и читается из него', () => {
    
    useBoardSizeStore.getState().setSize(700);
    expect(readStoredBoardSize()).toBe(700);

    
    useBoardSizeStore.getState().setSize(null);
    expect(readStoredBoardSize()).toBeNull();

    
    localStorage.setItem(BOARD_SIZE_KEY, '5000');

    
    expect(readStoredBoardSize()).toBe(BOARD_SIZE_MAX_PX);

    
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('хранилище недоступно');
    });

    
    expect(() => useBoardSizeStore.getState().setSize(800)).not.toThrow();
    expect(useBoardSizeStore.getState().size).toBe(800);
    setItem.mockRestore();
  });
});
