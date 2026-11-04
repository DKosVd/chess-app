import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { clickSquare, hasPiece, pieceCount, playMove, playMoveAndWait } from '@/test/board';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { completePuzzle, puzzleCatalog } from '@/mocks/state/puzzles';
import { formatRatingDelta, puzzleRunHref } from '@/features/puzzles/constants';
import {
  PUZZLE_AUTO_NEXT_KEY,
  usePuzzleAutoNextStore,
} from '@/features/puzzles/hooks/puzzle-auto-next-store';
import { FREQUENT_THEMES_LIMIT, catalogSize } from '@/features/puzzles/utils/suggestions';



const START_RATING = 1500;

const MIX = 'mix';
const ENDGAME = 'endgame';
const NEXT = STR.puzzles.next;
const PICK = STR.puzzles.toPick;
const SKIP = STR.session.skip;
const ADVANCE = STR.session.next;



function captureCompletes() {
  const captured = { current: [] as { puzzleId: string; win: boolean }[] };
  server.use(
    http.post('/api/v1/puzzles/:puzzleId/complete', async ({ request, params }) => {
      const body = (await request.json()) as { win: boolean };
      const puzzleId = String(params.puzzleId);
      captured.current.push({ puzzleId, win: body.win });
      return HttpResponse.json(completePuzzle(PERSONAS.lite.userId, puzzleId, body.win));
    }),
  );
  return captured;
}


async function puzzleOnBoard(puzzleId: string): Promise<HTMLElement> {
  
  return screen.findByText(puzzleId, { exact: false });
}


async function pickRating(expected: number) {
  await waitFor(() => {
    const metrics = screen.getByText(STR.puzzles.ratingLabel).closest('p');
    expect(within(metrics as HTMLElement).getByText(String(expected))).toBeInTheDocument();
  });
}


function angleLink(id: 'mix' | 'mixWeakest' | 'endgame'): HTMLElement {
  const card = document.querySelector<HTMLElement>(`[data-entry="${id}"]`);
  if (!card) throw new Error(`Карточка входа «${id}» не найдена`);
  return card;
}


function runRatingRow(label: string): string {
  const row = screen.getByText(label).closest('div');
  if (!row) throw new Error(`Строка рейтинга «${label}» не найдена`);
  return row.textContent ?? '';
}


function outcomeLine(start: string): string {
  const line = screen.getByText(
    (_content, element) =>
      element?.tagName === 'P' && (element.textContent ?? '').startsWith(`${start}: `),
  );
  return line.textContent ?? '';
}


function puzzlesHub() {
  return screen.findByRole('heading', { name: STR.puzzles.title, level: 1 });
}

describe('Пазлы: хаб тренинг-рума', () => {
  it('в выборе показывает рейтинг пазлов из профиля и ссылки на оба угла', async () => {
    
    await renderApp(ROUTES.trainPuzzles);

    
    expect(await puzzlesHub()).toBeInTheDocument();
    await pickRating(START_RATING);
    expect(angleLink(MIX)).toHaveAttribute('href', puzzleRunHref('mix'));
    expect(angleLink(ENDGAME)).toHaveAttribute('href', puzzleRunHref('endgame'));
    
    expect(angleLink(MIX)).toHaveTextContent(STR.puzzles.mixEntries.roundRobin.hint);
    expect(angleLink(ENDGAME)).toHaveTextContent(STR.puzzles.angleHints.endgame);
  });

  it('углы, совет и частые темы показывают рейтинг своей категории', async () => {
    
    await renderApp(ROUTES.trainPuzzles);
    
    await puzzlesHub();

    
    const frequent = await screen.findByRole('region', { name: STR.puzzles.frequentTitle });
    const motif = within(frequent).getByRole('link', { name: /^Мат по последней горизонтали,/ });
    expect(motif).toHaveTextContent(`${STR.puzzles.cardRatingLabel}: 1380`);
    expect(motif).toHaveAccessibleName(/Мой рейтинг: 1380/);

    
    const advice = await screen.findByRole('region', { name: STR.puzzles.recommendTitle });
    expect(within(advice).getByRole('link', { name: /^Вилка,/ })).toHaveTextContent(
      `${STR.puzzles.cardRatingLabel}: 1405`,
    );

    
    
    expect(angleLink(MIX)).not.toHaveAccessibleName(/Мой рейтинг/);
    expect(angleLink(ENDGAME)).toHaveAccessibleName(/Мой рейтинг: 2311/);
    
    expect(angleLink(MIX)).toHaveAccessibleName(
      new RegExp(
        `^${STR.puzzles.mixEntries.roundRobin.label}.*${STR.puzzles.mixEntries.roundRobin.hint.replace(/\.$/, '')}$`,
      ),
    );
  });

  it('иконка различает уровни: у входа — вид тренировки, у строки — категория темы', async () => {
    
    await renderApp(ROUTES.trainPuzzles);
    await puzzlesHub();

    
    
    expect(angleLink(MIX).querySelector('svg')).not.toBeNull();
    expect(angleLink(ENDGAME).querySelector('svg')).not.toBeNull();

    
    
    
    
    const frequent = await screen.findByRole('region', { name: STR.puzzles.frequentTitle });
    const mateRow = within(frequent).getByRole('link', { name: /^Мат по последней горизонтали,/ });
    const mateIcon = mateRow.querySelector('svg');
    expect(mateIcon).not.toBeNull();

    const advice = await screen.findByRole('region', { name: STR.puzzles.recommendTitle });
    const forkRow = within(advice).getByRole('link', { name: /^Вилка,/ });
    const forkIcon = forkRow.querySelector('svg');
    expect(forkIcon).not.toBeNull();
    expect(mateIcon?.innerHTML).not.toBe(forkIcon?.innerHTML);
  });

  it('уровни страницы различаются плотностью: вход выше, строки списка ниже', async () => {
    
    await renderApp(ROUTES.trainPuzzles);
    await puzzlesHub();
    const frequent = await screen.findByRole('region', { name: STR.puzzles.frequentTitle });

    
    
    
    expect(angleLink(MIX).className).toContain('min-h-20');
    const themeRow = within(frequent).getAllByRole('link')[0];
    expect(themeRow.className).toContain('min-h-14');
    expect(angleLink(MIX).className).not.toContain('min-h-14');

    
    
    expect(within(frequent).getByRole('heading', { level: 2 }).className).toContain('text-[22px]');
    expect(themeRow.querySelector('span.text-sm')?.className).toContain('text-sm');

    
    
    const nameAndRating = angleLink(MIX).querySelector('span.flex-1');
    expect(nameAndRating?.className).toContain('flex-col');
    expect(nameAndRating?.className).toContain('sm:flex-row');
  });

  it('совет хаба — темы с отставанием, по порядку, и без тем без истории', async () => {
    
    await renderApp(ROUTES.trainPuzzles);
    await puzzlesHub();

    
    const advice = await screen.findByRole('region', { name: STR.puzzles.recommendTitle });
    expect(
      within(advice)
        .getAllByRole('link')
        .map((card) => card.getAttribute('href')),
    ).toEqual([
      puzzleRunHref({ kind: 'theme', token: 'fork' }),
      puzzleRunHref({ kind: 'theme', token: 'mateIn1' }),
    ]);
    
    
    const first = within(advice).getAllByRole('link')[0];
    expect(first).toHaveAccessibleName(
      `Вилка, Мой рейтинг: 1405, ${formatRatingDelta(-95)} ${STR.puzzles.deficitNote} · 5 партий`,
    );
    expect(first).toHaveTextContent(`${formatRatingDelta(-95)} ${STR.puzzles.deficitNote}`);
    
    expect(
      within(advice).queryByRole('link', { name: /^Мат по последней горизонтали/ }),
    ).toBeNull();
  });

  it('хаб даёт частые темы и путь в полный каталог', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.trainPuzzles);
    await puzzlesHub();

    
    const frequent = await screen.findByRole('region', { name: STR.puzzles.frequentTitle });
    expect(within(frequent).getAllByRole('listitem')).toHaveLength(FREQUENT_THEMES_LIMIT);
    
    
    expect(within(frequent).getAllByRole('link')[0]).toHaveAttribute(
      'href',
      puzzleRunHref({ kind: 'theme', token: 'pin' }),
    );
    expect(within(frequent).queryByRole('link', { name: /^Вилка/ })).toBeNull();
    expect(within(frequent).queryByRole('link', { name: /^Эндшпиль/ })).toBeNull();

    
    await user.click(
      within(frequent).getByRole('link', {
        name: `${STR.puzzles.catalogAllLink} (${catalogSize(puzzleCatalog())})`,
      }),
    );

    
    expect(window.location.pathname).toBe(ROUTES.puzzlesCatalog);
  });

  it('сбой каталога не запирает хаб: сказано словами, есть повтор и путь в каталог', async () => {
    
    server.use(
      http.get('/api/v1/puzzles/catalog', () =>
        HttpResponse.json({ error: 'boom' }, { status: 500 }),
      ),
    );
    await renderApp(ROUTES.trainPuzzles);

    
    const frequent = await screen.findByRole('region', { name: STR.puzzles.frequentTitle });
    expect(await within(frequent).findByRole('alert')).toHaveTextContent(STR.puzzles.motifsError);
    
    expect(angleLink(MIX)).toBeInTheDocument();
    
    expect(
      within(frequent).getByRole('link', { name: STR.puzzles.catalogAllLink }),
    ).toHaveAttribute('href', ROUTES.puzzlesCatalog);
    
    expect(within(frequent).getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
  });

  it('старт угла уводит на отдельную страницу прогона', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.trainPuzzles);
    
    await puzzlesHub();

    
    await user.click(angleLink(MIX));

    
    expect(window.location.pathname).toBe(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();
    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: STR.puzzles.angleLabel }),
    ).not.toBeInTheDocument();
  });
});

describe('Пазлы: каталог тем и дебютов', () => {
  it('показывает обе группы, ищет по-русски и уводит на прогон мотива', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.puzzlesCatalog);

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.puzzles.catalogTitle }),
    ).toBeInTheDocument();
    
    
    const themesHeading = await screen.findByRole('heading', { level: 2, name: 'Темы' });
    expect(themesHeading.querySelector('svg')).not.toBeNull();
    expect(themesHeading).not.toHaveTextContent(String(puzzleCatalog().themes.length));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Темы' }).parentElement?.textContent,
    ).toContain(String(puzzleCatalog().themes.length));
    expect(screen.getByRole('heading', { level: 2, name: 'Дебюты' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Дебюты' }).querySelector('svg'),
    ).not.toBeNull();

    
    await user.type(screen.getByLabelText(STR.puzzles.motifsSearchLabel), 'мат в 1');
    const card = await screen.findByRole('link', { name: /^Мат в 1,/ });

    
    expect(card).toHaveAccessibleName('Мат в 1, 412 задач, Мой рейтинг: 1470');
    
    expect(screen.queryByRole('heading', { level: 2, name: /^Дебюты/ })).toBeNull();

    
    await user.click(card);

    
    expect(window.location.pathname).toBe('/puzzles/t-mateIn1');
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();
  });

  it('ничего не нашлось — сказано словами, а не пустым списком', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.puzzlesCatalog);

    
    await user.type(
      await screen.findByLabelText(STR.puzzles.motifsSearchLabel),
      'такого мотива нет',
    );

    
    expect(await screen.findByText(STR.puzzles.motifsEmpty)).toBeInTheDocument();
  });

  it('возвращает к выбору угла: путь назад ведёт в хаб пазлов', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.puzzlesCatalog);

    
    
    await user.click(await screen.findByRole('link', { name: STR.puzzles.catalogBack }));

    
    expect(window.location.pathname).toBe(ROUTES.trainPuzzles);
    expect(await puzzlesHub()).toBeInTheDocument();
  });
});

describe('Пазлы: страница прогона', () => {
  it('ходит только сторона хода: чужую фигуру не взять, а неверный ход откатывается', async () => {
    
    const completes = captureCompletes();
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();
    const before = pieceCount();

    
    clickSquare('h8');
    clickSquare('g8');

    
    
    
    expect(screen.getByRole('button', { name: STR.gameHistory.prevMove })).toBeDisabled();
    expect(document.querySelector('[data-play-panel] [data-move-list]')).toBeNull();
    expect(hasPiece('h8')).toBe(true);

    
    clickSquare('g6');
    clickSquare('h6');

    
    
    expect(await screen.findByText(STR.puzzles.errorNotice)).toBeInTheDocument();
    await waitFor(() => {
      expect(hasPiece('h6')).toBe(true);
      expect(hasPiece('g6')).toBe(false);
    });

    
    await waitFor(() => {
      expect(hasPiece('g6')).toBe(true);
      expect(hasPiece('h6')).toBe(false);
    });
    expect(pieceCount()).toBe(before);

    
    expect(completes.current).toHaveLength(0);
    expect(screen.queryByText(STR.puzzles.winText)).not.toBeInTheDocument();
  });

  it('второй мат в конце зачитывается победой: в дампе записан только один', async () => {
    
    const completes = captureCompletes();
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();

    
    await playMoveAndWait('f7', 'f8');

    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'ciPYw', win: true }]));
    const win = await screen.findByText(STR.puzzles.winText);
    expect(win).toBeInTheDocument();

    
    
    
    expect(win.className).toContain('bg-good');
    expect(win.className).toContain('text-on-good');
    expect(win.className).not.toContain('bg-good-soft');
  });

  it('«Ход» снимает зачёт: пазл доигрывается, но уходит нерешённым', async () => {
    
    const completes = captureCompletes();
    const user = userEvent.setup();
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();

    
    
    await user.click(screen.getByRole('button', { name: STR.session.hintHighlight }));
    await user.click(screen.getByRole('button', { name: STR.session.hintMoveShort }));

    
    expect(await screen.findByText(STR.puzzles.hintNotice)).toBeInTheDocument();

    
    await playMoveAndWait('f7', 'g7');

    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'ciPYw', win: false }]));
    expect(await screen.findByText(STR.puzzles.hintLossText)).toBeInTheDocument();
    expect(screen.queryByText(STR.puzzles.winText)).not.toBeInTheDocument();
  });

  it('«Подсказка» тоже снимает зачёт', async () => {
    
    const completes = captureCompletes();
    const user = userEvent.setup();
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.session.hintHighlight }));
    expect(await screen.findByText(STR.puzzles.hintNotice)).toBeInTheDocument();
    await playMoveAndWait('f7', 'g7');

    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'ciPYw', win: false }]));
    expect(await screen.findByText(STR.puzzles.hintLossText)).toBeInTheDocument();
  });

  it('решённый пазл уходит как win, рейтинг растёт, «Следующий» берёт другой пазл', async () => {
    
    const completes = captureCompletes();
    const user = userEvent.setup();
    await renderApp(puzzleRunHref('mix'));

    
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();
    
    
    const boardMeta = document.querySelector('[data-play-board-meta]');
    expect(boardMeta).not.toBeNull();
    expect(boardMeta?.textContent).toContain(STR.puzzles.categoryRatingLabel);
    expect(boardMeta?.textContent).toContain(STR.puzzles.overallRatingLabel);
    expect(runRatingRow(STR.puzzles.categoryRatingLabel)).toContain('Мат в 1');
    expect(runRatingRow(STR.puzzles.categoryRatingLabel)).toContain('1470');
    expect(runRatingRow(STR.puzzles.overallRatingLabel)).toContain(String(START_RATING));

    
    await playMoveAndWait('f7', 'g7');
    await screen.findByText(STR.puzzles.winText);
    expect(screen.queryByRole('button', { name: ADVANCE })).not.toBeInTheDocument();

    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'ciPYw', win: true }]));
    expect(await screen.findByText(STR.puzzles.winText)).toBeInTheDocument();
    
    const mark = document.querySelector('[data-piece-badge]');
    expect(mark?.getAttribute('title')).toBe(STR.board.moveCorrect);
    
    
    await screen.findByText(STR.puzzles.winText);
    expect(outcomeLine('Мат в 1')).toBe('Мат в 1: было 1470 → стало 1482 +12');
    expect(outcomeLine(STR.puzzles.overallRatingLabel)).toBe(
      'Общий рейтинг: было 1500 → стало 1512 +12',
    );
    
    expect(runRatingRow(STR.puzzles.categoryRatingLabel)).toContain('1482');
    expect(runRatingRow(STR.puzzles.overallRatingLabel)).toContain('1512');

    
    await user.click(screen.getByRole('button', { name: NEXT }));

    
    expect(await puzzleOnBoard('YYGP3')).toBeInTheDocument();
    expect(screen.queryByText(STR.puzzles.winText)).not.toBeInTheDocument();
    
    expect(document.querySelector('[data-piece-badge]')).toBeNull();

    
    
    await user.click(screen.getByRole('button', { name: PICK }));
    expect(window.location.pathname).toBe(ROUTES.trainPuzzles);
    await pickRating(1512);
  });

  it('берёт пазл того угла, что стоит в адресе', async () => {
    
    await renderApp(puzzleRunHref('endgame'));

    
    expect(await puzzleOnBoard('Zx9Kp')).toBeInTheDocument();
  });

  it('неизвестный угол в адресе играем как «Микс»', async () => {
    
    await renderApp(ROUTES.puzzlesRun.replace(':angle', 'blitz'));

    
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();
  });

  it('сдача (пропуск) уходит как win: false, рейтинг пазлов падает', async () => {
    
    const completes = captureCompletes();
    const user = userEvent.setup();
    await renderApp(puzzleRunHref('endgame'));

    
    expect(await puzzleOnBoard('Zx9Kp')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: SKIP }));
    expect(await screen.findByText(STR.puzzles.lossText)).toBeInTheDocument();

    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'Zx9Kp', win: false }]));
    expect(await screen.findByText(STR.puzzles.lossText)).toBeInTheDocument();
    
    expect(outcomeLine(STR.puzzles.overallRatingLabel)).toBe(
      'Общий рейтинг: было 1500 → стало 1488 −12',
    );
    expect(runRatingRow(STR.puzzles.overallRatingLabel)).toContain('1488');
  });

  it('выход в хаб: подтверждение, возврат к выбору и ноль итогов на сервере', async () => {
    
    const completes = captureCompletes();
    const user = userEvent.setup();
    await renderApp(puzzleRunHref('endgame'));
    expect(await puzzleOnBoard('Zx9Kp')).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: PICK }));

    
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.trainPuzzles));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(completes.current).toHaveLength(0);
    await pickRating(START_RATING);
  });

  it('«Показать решение» показывает конечное положение и сразу закрывает пазл', async () => {
    
    const completes = captureCompletes();
    const user = userEvent.setup();
    await renderApp(puzzleRunHref('endgame'));
    expect(await puzzleOnBoard('Zx9Kp')).toBeInTheDocument();
    expect(hasPiece('g7')).toBe(true);
    expect(hasPiece('g8')).toBe(false);

    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));

    
    
    const revealedText = await screen.findByText(STR.session.revealedText);
    expect(revealedText).toBeInTheDocument();
    
    
    expect(revealedText).not.toHaveAttribute('role');
    await waitFor(() => expect(hasPiece('g8')).toBe(true));
    expect(hasPiece('g7')).toBe(false);
    for (const square of ['g7', 'g8']) {
      const layer = document.querySelector(`[data-square="${square}"] > div`);
      expect(layer?.getAttribute('style')).toContain('--board-active-soft');
    }

    
    
    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'Zx9Kp', win: false }]));
    expect(screen.queryByRole('button', { name: SKIP })).not.toBeInTheDocument();

    
    
    
    const meta = document.querySelector('[data-play-meta]');
    expect(meta).not.toBeNull();
    expect(within(meta as HTMLElement).getByText(STR.puzzles.lossText)).toBeInTheDocument();
    const next = within(meta as HTMLElement).getByRole('button', { name: NEXT });
    expect(next).toBeInTheDocument();
    
    
    const boardMeta = document.querySelector('[data-play-board-meta]');
    expect(boardMeta).not.toBeNull();
    const autoNext = within(boardMeta as HTMLElement).getByRole('switch', {
      name: STR.puzzles.autoNextLabel,
    });
    expect(autoNext).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.gameHistory.prevMove }));

    
    
    await waitFor(() => expect(hasPiece('g8')).toBe(false));
    expect(hasPiece('g7')).toBe(true);

    
    await user.click(within(meta as HTMLElement).getByRole('button', { name: NEXT }));

    
    expect(await screen.findByText(STR.puzzles.emptyPool)).toBeInTheDocument();
  });

  it('«Показать решение» играет всю линию: ответы соперника видны, ходим по истории', async () => {
    
    
    
    const user = userEvent.setup();
    await renderApp(puzzleRunHref({ kind: 'theme', token: 'quietMove' }));
    expect(await puzzleOnBoard('80MNJ')).toBeInTheDocument();
    expect(hasPiece('b7')).toBe(true);
    expect(screen.getByText(STR.board.turnBlack)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));

    
    
    expect(await screen.findByText(STR.session.revealedText)).toBeInTheDocument();
    await waitFor(() => expect(hasPiece('c3')).toBe(true));
    expect(hasPiece('c5')).toBe(true);
    expect(hasPiece('b7')).toBe(false);
    expect(hasPiece('c4')).toBe(false);
    expect(pieceCount()).toBe(6);
    
    expect(screen.queryByText(STR.board.turnBlack)).not.toBeInTheDocument();

    
    
    expect(document.querySelector('[data-play-panel] [data-move-list]')).toBeNull();

    
    await user.click(screen.getByRole('button', { name: STR.gameHistory.prevMove }));
    await waitFor(() => expect(hasPiece('c3')).toBe(false));
    expect(hasPiece('c4')).toBe(true);

    await user.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));
    await waitFor(() => expect(hasPiece('b7')).toBe(true));
    expect(hasPiece('c6')).toBe(true);

    
    for (let step = 0; step < 8; step += 1) {
      const forward = screen.getByRole('button', { name: STR.gameHistory.nextMove });
      if (forward.hasAttribute('disabled')) break;
      await user.click(forward);
    }

    
    await waitFor(() => expect(hasPiece('c3')).toBe(true));

    
    await user.click(screen.getByRole('button', { name: STR.gameHistory.toEnd }));

    
    await waitFor(() => expect(hasPiece('c3')).toBe(true));
    expect(screen.getByRole('button', { name: STR.gameHistory.toEnd })).toBeDisabled();
  });

  it('когда пул угла исчерпан, показывает путь назад, а не пустую доску', async () => {
    
    captureCompletes();
    const user = userEvent.setup();
    await renderApp(puzzleRunHref('endgame'));

    
    expect(await puzzleOnBoard('Zx9Kp')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: SKIP }));
    await screen.findByText(STR.puzzles.lossText);
    await user.click(screen.getByRole('button', { name: NEXT }));

    
    expect(await screen.findByText(STR.puzzles.emptyPool)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: PICK }));
    expect(window.location.pathname).toBe(ROUTES.trainPuzzles);
    await pickRating(1488);
  });
});


describe('Пазлы: решение уходит само, автопереход — по выбору', () => {
  it('решённый пазл отправляется без нажатия: кнопки «Дальше» у доски нет', async () => {
    
    const completes = captureCompletes();
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();

    
    await playMoveAndWait('f7', 'g7');
    expect(await screen.findByText(STR.puzzles.winText)).toBeInTheDocument();

    
    expect(screen.queryByRole('button', { name: ADVANCE })).not.toBeInTheDocument();

    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'ciPYw', win: true }]));
    expect(await screen.findByText(STR.puzzles.winText)).toBeInTheDocument();
  });

  it('чекбокс «сразу к следующей задаче» стоит левым краем доски, включается в решении и ведёт дальше сам', async () => {
    
    const completes = captureCompletes();
    const user = userEvent.setup();
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();

    const toggle = screen.getByRole('switch', { name: STR.puzzles.autoNextLabel });
    const boardMeta = document.querySelector('[data-play-board-meta]');
    expect(boardMeta).not.toBeNull();
    
    expect(within(boardMeta as HTMLElement).getByRole('switch')).not.toBeChecked();

    
    await user.click(toggle);
    await playMoveAndWait('f7', 'g7');
    expect(await screen.findByText(STR.puzzles.winText)).toBeInTheDocument();

    
    expect(await puzzleOnBoard('YYGP3')).toBeInTheDocument();
    expect(screen.queryByText(STR.puzzles.winText)).not.toBeInTheDocument();
    expect(completes.current).toEqual([{ puzzleId: 'ciPYw', win: true }]);

    
    expect(localStorage.getItem(PUZZLE_AUTO_NEXT_KEY)).toBe('true');
  });

  it('выключенный на итоге автопереход останавливает прогон: вердикт остаётся на экране', async () => {
    
    captureCompletes();
    const user = userEvent.setup();
    usePuzzleAutoNextStore.setState({ autoNext: true });
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();

    
    await playMoveAndWait('f7', 'g7');
    expect(await screen.findByText(STR.puzzles.winText)).toBeInTheDocument();
    await user.click(screen.getByRole('switch', { name: STR.puzzles.autoNextLabel }));

    
    await new Promise((resolve) => setTimeout(resolve, 1100));
    expect(screen.getByText(STR.puzzles.winText)).toBeInTheDocument();
    expect(screen.getByText('ciPYw', { exact: false })).toBeInTheDocument();
    expect(localStorage.getItem(PUZZLE_AUTO_NEXT_KEY)).toBeNull();
  });
});

describe('Пазлы: цена ошибки и один вердикт на экране', () => {
  it('ошибка снимает зачёт: дорешать можно, но пазл уходит нерешённым', async () => {
    
    const completes = captureCompletes();
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();

    
    playMove('g6', 'h6');
    await screen.findByText(STR.puzzles.errorNotice);
    
    await waitFor(() => {
      expect(hasPiece('h6')).toBe(true);
      expect(hasPiece('g6')).toBe(false);
    });
    await waitFor(() => {
      expect(hasPiece('g6')).toBe(true);
      expect(hasPiece('h6')).toBe(false);
    });
    
    
    expect(screen.queryByText(STR.puzzles.errorNotice)).not.toBeInTheDocument();
    await playMoveAndWait('f7', 'g7');

    
    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'ciPYw', win: false }]));
    expect(await screen.findByText(STR.puzzles.errorLossText)).toBeInTheDocument();
    expect(screen.queryByText(STR.puzzles.winText)).not.toBeInTheDocument();
  });

  it('вердикт на экране один: решённый пазл не пишет «Верно» дважды', async () => {
    
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();
    await playMoveAndWait('f7', 'g7');

    
    expect(await screen.findByText(STR.puzzles.winText)).toBeInTheDocument();
    expect(screen.queryByText(STR.session.solvedText)).not.toBeInTheDocument();
  });

  it('после сдачи вердикт тоже один: «Пропущено» плеер не пишет', async () => {
    
    const user = userEvent.setup();
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: SKIP }));

    
    expect(await screen.findByText(STR.puzzles.lossText)).toBeInTheDocument();
    expect(screen.queryByText(STR.session.skippedText)).not.toBeInTheDocument();
  });

  it('шапка показывает только рейтинги: номер и пул — скрытый текст', async () => {
    
    await renderApp(puzzleRunHref('mix'));
    expect(await puzzleOnBoard('ciPYw')).toBeInTheDocument();

    
    
    expect(screen.getByText(/№ciPYw/)).toHaveClass('sr-only');
    expect(runRatingRow(STR.puzzles.categoryRatingLabel)).toContain('Мат в 1');
    expect(runRatingRow(STR.puzzles.overallRatingLabel)).toContain(String(START_RATING));
  });
});
