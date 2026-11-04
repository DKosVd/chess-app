import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, delay, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { DRILL_COLOR_PARAM, DRILL_PGN_PARAM } from '@/api/drills';
import { recordDrillAttempt } from '@/mocks/state/drills';
import { boardActions } from '@/test/board';
import { PERSONAS } from '@/test/personas';
import { nestedCards } from '@/test/nested-cards';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import type { EvalCategoryId } from '@/features/drills/constants';
import { EVAL_CATEGORIES } from '@/features/drills/constants';
import {
  drillSetupHref,
  drillRunHref,
  DRILL_MODE_QUERY_PARAM,
  DRILL_SETUP_PARAM,
  HUB_DRILL_KINDS,
} from '@/features/drills/constants';




function clickSquare(square: string) {
  const element = document.querySelector(`[data-square="${square}"]`);
  if (!element) throw new Error(`Клетка ${square} не найдена на доске`);
  fireEvent.click(element);
}

function playMove(from: string, to: string) {
  clickSquare(from);
  clickSquare(to);
}


async function waitForBoard() {
  await screen.findByRole('button', { name: STR.session.skip });
}


function evalChip(id: EvalCategoryId): HTMLElement {
  const category = EVAL_CATEGORIES.find((candidate) => candidate.id === id);
  if (!category) throw new Error(`Категория не найдена: ${id}`);
  return screen.getByRole('button', {
    name: (accessibleName) => accessibleName.includes(category.rangeLabel),
  });
}


function historyNumbers(): string[] {
  return screen
    .getAllByText(new RegExp(`^${STR.drills.historyCard} \\d+$`))
    .map((node) => node.textContent ?? '');
}


const INTUITION_FIRST_ID = 'd1000000-0000-4000-8000-000000000001';
const INTUITION_SECOND_ID = 'd1000000-0000-4000-8000-000000000002';


const KARPOV_META = /Карпов, Анатолий \(2750\)/;


const QGD_CARD_FEN = 'r3k2r/pp3ppp/8/8/8/8/PP3PPP/R3K2R w KQkq - 0 1';

describe('Дриллы: INTUITION — один лучший ход', () => {
  it('засчитывает эталонный ход и показывает разбор', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single'));
    await waitForBoard();

    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();

    
    playMove('a1', 'a8');

    
    const verdict = await screen.findByRole('alert');
    expect(verdict).toHaveTextContent(STR.drills.correct);
    
    
    
    expect(verdict.closest('[data-play-meta]')).not.toBeNull();
    expect(verdict.closest('[data-play-panel]')).toBeNull();
    
    expect(screen.getByText(new RegExp(STR.drills.solutionYourMove))).toBeInTheDocument();
    
    const table = screen.getByRole('table');
    expect(screen.getByText(STR.drills.bestMoves)).toBeInTheDocument();
    const firstRow = within(table).getAllByRole('row')[1];
    expect(firstRow).toHaveTextContent('Ra8#');
    expect(firstRow).toHaveTextContent(STR.drills.referenceMark);
    
    const badge = await waitFor(() => {
      const element = document.querySelector('[data-piece-badge]');
      expect(element).not.toBeNull();
      return element as HTMLElement;
    });
    expect(badge.getAttribute('title')).toBe(STR.board.moveCorrect);
    expect(badge.className).toContain('bg-good');
    const landed = document.querySelector('[data-square="a8"] > div');
    expect(landed?.getAttribute('style')).toContain('--board-verdict-good');
    
    expect(screen.queryByText(STR.board.turnWhite)).not.toBeInTheDocument();
  });

  it('не подсказывает очевидное: строки «Сделай ход на доске» на карточке нет', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single'));
    await waitForBoard();

    
    
    
    expect(screen.queryByText(/Сделай ход на доске/)).not.toBeInTheDocument();
  });

  it('на неверный ход без движка не пишет «ошибка», а показывает расхождение', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single'));
    await waitForBoard();

    
    playMove('a1', 'a2');

    
    const verdict = await screen.findByRole('alert');
    expect(verdict).toHaveTextContent(STR.drills.wrongUnchecked);
    expect(verdict).toHaveTextContent(STR.drills.verdict.unchecked);
    expect(verdict).not.toHaveTextContent(STR.drills.wrong);
    expect(verdict).not.toHaveTextContent('Лучший ход движка');
    const table = screen.getByRole('table');
    const firstRow = within(table).getAllByRole('row')[1];
    expect(firstRow).toHaveTextContent('Ra8#');
    expect(firstRow).toHaveTextContent(STR.drills.referenceMark);
    
    const landed = document.querySelector('[data-square="a2"] > div');
    expect(landed?.getAttribute('style')).toContain('--board-verdict-miss');
  });

  it('ведёт к следующей карточке кнопкой «Дальше»', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillRunHref('INTUITION', 'single'));
    await waitForBoard();
    playMove('a1', 'a8');

    
    await user.click(await screen.findByRole('button', { name: STR.drills.next }));

    
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: STR.session.skip })).toBeInTheDocument();
  });

  it('«Пропустить» уходит пустым телом и сразу открывает следующую карточку', async () => {
    
    const bodies: Record<string, unknown>[] = [];
    server.use(
      http.post('/api/v1/drills/:id/attempts', async ({ request, params }) => {
        const body = (await request.json()) as Record<string, unknown>;
        bodies.push(body);
        
        await delay(50);
        const response = recordDrillAttempt(
          PERSONAS.lite.userId,
          String(params.id),
          body as Parameters<typeof recordDrillAttempt>[2],
        );
        return HttpResponse.json(response);
      }),
    );
    const user = userEvent.setup();
    await renderApp(drillRunHref('INTUITION', 'single'));
    await waitForBoard();

    
    await user.click(screen.getByRole('button', { name: STR.session.skip }));

    
    
    const skipButton = screen.getByRole('button', { name: STR.session.skip });
    await waitFor(() => expect(skipButton).toHaveAttribute('aria-busy', 'true'));
    expect(skipButton).toBeDisabled();
    
    expect(skipButton).toHaveTextContent(STR.session.skip);
    expect(skipButton.querySelectorAll('svg')).toHaveLength(1);
    expect(screen.queryByText(STR.drills.sending)).not.toBeInTheDocument();

    
    
    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toEqual({});
    await waitFor(() =>
      expect(screen.getByRole('button', { name: STR.session.skip })).toBeEnabled(),
    );
    expect(screen.queryByRole('button', { name: STR.drills.next })).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('Дриллы: QUIET — любой кандидат верен', () => {
  it('засчитывает ход из списка кандидатов и помечает его как свой', async () => {
    
    await renderApp(drillRunHref('QUIET', 'single'));
    await waitForBoard();

    
    playMove('d2', 'd3');

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.drills.correct);
    const candidates = screen.getByText(STR.drills.bestMoves).closest('div');
    expect(candidates).not.toBeNull();
    expect(
      within(candidates as HTMLElement).getByText(new RegExp(STR.drills.playedMark)),
    ).toBeInTheDocument();
  });

  it('не засчитывает ход вне списка кандидатов', async () => {
    
    await renderApp(drillRunHref('QUIET', 'single'));
    await waitForBoard();

    
    playMove('b2', 'b3');

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.drills.wrongUnchecked);
    
    
    expect(screen.getByText(new RegExp(STR.drills.solutionYourMove))).toBeInTheDocument();
    expect(screen.getByText('b3')).toBeInTheDocument();
    
    const badge = await waitFor(() => {
      const element = document.querySelector('[data-piece-badge]');
      expect(element).not.toBeNull();
      return element as HTMLElement;
    });
    expect(badge.getAttribute('title')).toBe(STR.board.moveWrong);
    expect(badge.className).toContain('bg-miss-solid');
  });
});

describe('Дриллы: EVAL — оценка позиции', () => {
  it('засчитывает верную категорию', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillRunHref('EVAL', 'single'));
    await screen.findByText(STR.drills.evalQuestion);

    
    expect(screen.queryByText(STR.board.turnWhite)).not.toBeInTheDocument();
    expect(screen.queryByText(STR.board.turnBlack)).not.toBeInTheDocument();

    
    await user.click(evalChip('equal'));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.drills.correct);
    expect(screen.getByText(new RegExp(`^${STR.drills.evalCorrect}`))).toBeInTheDocument();
  });

  it('даёт частичный балл за соседнюю категорию', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillRunHref('EVAL', 'single'));
    await screen.findByText(STR.drills.evalQuestion);

    
    await user.click(evalChip('slight'));

    
    const verdict = await screen.findByRole('alert');
    expect(verdict).toHaveTextContent(STR.drills.partial);
    expect(verdict).toHaveTextContent(`${STR.drills.scoreLabel}: 0.5`);
  });
});

describe('Дриллы: спринт', () => {
  it('«Завершить» закрывает прогон и показывает итог по пройденному', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'storm'));
    await waitForBoard();
    playMove('a1', 'a8');
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.drills.correct);

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.finish }));

    
    expect(await screen.findByText(STR.drills.stormFinish)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.stormStopped)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.historyTitle)).toBeInTheDocument();
    expect(historyNumbers()).toEqual([`${STR.drills.historyCard} 1`]);
  });

  it('«Пропустить» в спринте — ошибка, и сразу следующая карточка', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillRunHref('INTUITION', 'storm'));
    await waitForBoard();

    
    await user.click(screen.getByRole('button', { name: STR.session.skip }));

    
    expect(await screen.findByText(`${STR.drills.errorsShort}: 1`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.session.skip })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.finish }));

    
    expect(await screen.findByText(STR.drills.stormFinish)).toBeInTheDocument();
    expect(historyNumbers()).toEqual([`${STR.drills.historyCard} 1`]);
    expect(screen.getAllByText(STR.drills.wrong)).toHaveLength(1);
  });

  it('спринт без лимита времени тоже можно завершить (QUIET/EVAL)', async () => {
    
    await renderApp(drillRunHref('QUIET', 'storm'));
    await waitForBoard();
    playMove('d2', 'd3');
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.drills.correct);

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.finish }));

    
    expect(await screen.findByText(STR.drills.stormFinish)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.stormStopped)).toBeInTheDocument();
    expect(historyNumbers()).toEqual([`${STR.drills.historyCard} 1`]);
  });

  it('«Завершить» без пройденных карточек возвращает в список заданий', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'storm'));
    await waitForBoard();

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.finish }));

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.drills.title }),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.stormFinish)).not.toBeInTheDocument();
  });

  it('считает верные и ошибки и сдаёт результат дня', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillRunHref('INTUITION', 'storm'));
    await waitForBoard();

    
    playMove('a1', 'a8');
    await user.click(await screen.findByRole('button', { name: STR.drills.next }));
    await screen.findByText(`${STR.drills.correctShort}: 1`);

    playMove('e1', 'g1');
    await user.click(await screen.findByRole('button', { name: STR.drills.next }));
    await screen.findByText(`${STR.drills.correctShort}: 2`);

    playMove('e2', 'e3');
    await user.click(await screen.findByRole('button', { name: STR.drills.next }));

    
    
    playMove('a8', 'a1');
    await user.click(await screen.findByRole('button', { name: STR.drills.next }));

    
    expect(await screen.findByText(STR.drills.stormFinish)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.historyTitle)).toBeInTheDocument();
    expect(screen.getAllByText(STR.drills.wrong)).toHaveLength(1);

    
    await user.click(screen.getByRole('button', { name: STR.drills.stormSubmit }));

    
    expect(await screen.findByText(STR.drills.stormSubmitted)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.leaderboardTitle)).toBeInTheDocument();
    
    
    expect(nestedCards()).toEqual([]);
    expect(screen.getByText(`· ${STR.drills.myRow}`)).toBeInTheDocument();
  });
});

describe('Дриллы: хаб', () => {
  it('показывает виды витрины карточками и открывает прогон по ссылке', async () => {
    
    await renderApp(ROUTES.trainDrills);

    
    expect(await screen.findByText(STR.drills.kinds.INTUITION)).toBeInTheDocument();

    
    
    
    const grid = screen.getByText(STR.drills.kinds.INTUITION).closest('ul');
    expect(grid?.querySelectorAll('a')).toHaveLength(HUB_DRILL_KINDS.length);
    expect(grid?.textContent).not.toContain(STR.drills.kinds.GUESS);

    
    
    for (const kind of HUB_DRILL_KINDS) {
      const card = within(grid as HTMLElement).getByRole('link', { name: STR.drills.kinds[kind] });
      expect(card).toHaveAttribute('href', drillSetupHref(kind));
      expect(card).toHaveTextContent(STR.drills.kindHints[kind]);
    }
  });

  it('у сыгранного режима — процент, у нетронутого — «нет попыток»', async () => {
    
    recordDrillAttempt(PERSONAS.lite.userId, INTUITION_FIRST_ID, { correct: true });
    recordDrillAttempt(PERSONAS.lite.userId, INTUITION_SECOND_ID, { correct: false });

    
    await renderApp(ROUTES.trainDrills);
    const intuition = (await screen.findByText(STR.drills.kinds.INTUITION)).closest('a');
    const quiet = screen.getByText(STR.drills.kinds.QUIET).closest('a');

    
    
    expect(intuition).toHaveTextContent('50%');
    expect(quiet).toHaveTextContent(STR.drills.noAttempts);
  });

  it('вид узнаётся иконкой', async () => {
    
    await renderApp(ROUTES.trainDrills);
    await screen.findByText(STR.drills.kinds.INTUITION);

    
    for (const kind of HUB_DRILL_KINDS) {
      const card = screen.getAllByRole('link', { name: STR.drills.kinds[kind] })[0];
      expect(card.querySelector('svg')).not.toBeNull();
    }

    
    
    expect(screen.queryByText(STR.drills.editorialBadge)).not.toBeInTheDocument();
  });

  it('витрина держится компактной ширины: виды не растягиваются на экран', async () => {
    
    await renderApp(ROUTES.trainDrills);
    await screen.findByText(STR.drills.kinds.INTUITION);

    
    
    const grid = screen.getByText(STR.drills.kinds.INTUITION).closest('ul');
    expect(grid?.className).toContain('max-w-5xl');
  });
});

describe('Дриллы: слой настройки', () => {
  it('узнаётся по иконке вида и называет суть одной строкой', async () => {
    
    await renderApp(drillSetupHref('INTUITION'));

    
    
    const heading = await screen.findByRole('heading', {
      level: 1,
      name: STR.drills.kinds.INTUITION,
    });
    expect(screen.getByText(STR.drills.kindSummary.INTUITION)).toBeInTheDocument();
    expect(heading.closest('header')?.querySelector('svg')).not.toBeNull();

    
    
    
    expect(screen.getByRole('button', { name: STR.drills.setupClose })).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.kindRules.INTUITION.verdict)).not.toBeInTheDocument();
  });

  it('выход на мобилке — «Назад» слева, и он закрывает слой', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));

    
    
    
    
    const back = await screen.findByRole('button', { name: STR.common.back });
    expect(back.className).toContain('sm:hidden');

    
    await user.click(back);

    
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('подпись идёт за выбранным режимом: у «Спринта» есть пояснение, у одной карточки его нет', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));

    
    
    expect(await screen.findByText(STR.drills.modeLabel)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.modeHints.stormTimed)).not.toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.drills.modes.storm }));

    
    
    expect(screen.getByText(STR.drills.modeHints.stormTimed)).toBeInTheDocument();
  });

  it('у вида без таймера спринт описан по карточкам: подпись не обещает лишнего', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('QUIET'));

    
    await user.click(await screen.findByRole('button', { name: STR.drills.modes.storm }));

    
    expect(screen.getByText(STR.drills.modeHints.stormUntimed)).toBeInTheDocument();
  });

  it('у вида без режима нет выбора, зато есть бейдж «из партий мастеров»', async () => {
    
    await renderApp(drillSetupHref('GUESS'));

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.drills.kinds.GUESS }),
    ).toBeInTheDocument();
    expect(screen.getByText(STR.drills.editorialBadge)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: STR.drills.modeLabel })).not.toBeInTheDocument();
  });

  it('сначала условия пула, потом режим: порядок слоя отвечает на «по чему» и «как»', async () => {
    
    await renderApp(drillSetupHref('INTUITION'));

    
    
    const opening = await screen.findByLabelText(STR.drills.openingLabel);
    const mode = screen.getByRole('group', { name: STR.drills.modeLabel });
    expect(opening.compareDocumentPosition(mode) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('в слое три условия пула: сторона, дебют и игрок, плюс итог', async () => {
    
    await renderApp(drillSetupHref('INTUITION'));

    
    expect(await screen.findByRole('group', { name: STR.drills.colorLabel })).toBeInTheDocument();
    expect(screen.getByLabelText(STR.drills.openingLabel)).toBeInTheDocument();
    expect(screen.getByLabelText(STR.drills.playerLabel)).toBeInTheDocument();
    expect(screen.getByRole('group', { name: STR.drills.resultLabel })).toBeInTheDocument();

    
    
    expect(screen.getAllByRole('combobox')).toHaveLength(2);
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);

    
    
    expect(screen.queryByLabelText(STR.drills.fenLabel)).not.toBeInTheDocument();
  });

  it('позиция есть только у «Хода мастера» и уезжает в прогон', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('GUESS'));

    
    const field = await screen.findByLabelText(STR.drills.fenLabel);
    await user.type(field, QGD_CARD_FEN);
    await user.click(screen.getByRole('button', { name: STR.drills.start }));

    
    expect(window.location.search).toContain('fen=');
  });

  it('битая позиция — отказ в слое, а не пустой пул после старта', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('GUESS'));

    
    await user.type(await screen.findByLabelText(STR.drills.fenLabel), 'не позиция');
    const before = window.location.search;
    await user.click(screen.getByRole('button', { name: STR.drills.start }));

    
    expect(screen.getByText(STR.drills.fenInvalid)).toBeInTheDocument();
    expect(window.location.search).toBe(before);
  });

  it('итог выбирается кнопкой и приводит партию этого итога', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));

    
    await user.click(await screen.findByRole('button', { name: STR.drills.resultWords.DRAW }));
    await user.click(screen.getByRole('button', { name: STR.drills.start }));
    await waitForBoard();

    
    expect(screen.getByText(STR.drills.filterLabel, { exact: false })).toHaveTextContent(
      STR.drills.resultWords.DRAW,
    );
    expect(screen.getByText(KARPOV_META)).toBeInTheDocument();
  });

  it('выбор в окне применяется по «Начать практику», а не сразу', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));

    
    expect(screen.getByRole('button', { name: STR.drills.colors.any })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    
    expect(
      screen
        .getByRole('button', { name: STR.drills.colors.any })
        .querySelectorAll('svg[data-figure]'),
    ).toHaveLength(2);
    expect(
      screen.getByRole('button', { name: STR.drills.colors.w }).querySelector('[data-figure="wK"]'),
    ).not.toBeNull();
    expect(
      screen.getByRole('button', { name: STR.drills.colors.b }).querySelector('[data-figure="bK"]'),
    ).not.toBeNull();
    expect(window.location.search).not.toContain(DRILL_COLOR_PARAM);

    
    await user.click(screen.getByRole('button', { name: STR.drills.colors.b }));
    await user.click(screen.getByRole('button', { name: STR.drills.modes.storm }));

    
    
    expect(screen.getByRole('button', { name: STR.drills.colors.b })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(window.location.search).not.toContain(DRILL_COLOR_PARAM);
    expect(window.location.search).toContain(`${DRILL_MODE_QUERY_PARAM}=single`);

    
    await user.click(screen.getByRole('button', { name: STR.drills.start }));

    
    await waitFor(() => expect(window.location.search).toContain(`${DRILL_COLOR_PARAM}=b`));
    expect(window.location.search).toContain(`${DRILL_MODE_QUERY_PARAM}=storm`);
  });

  it('крестик в углу слоя закрывает настройку и снимает признак из адреса', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));
    expect(window.location.search).toContain(DRILL_SETUP_PARAM);

    
    await user.click(await screen.findByRole('button', { name: STR.common.close }));

    
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: STR.drills.start })).not.toBeInTheDocument(),
    );
    expect(window.location.search).not.toContain(DRILL_SETUP_PARAM);
  });

  it('Escape закрывает настройку так же, как крестик', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));
    await screen.findByRole('button', { name: STR.drills.start });

    
    
    
    await user.keyboard('{Escape}');

    
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: STR.drills.start })).not.toBeInTheDocument(),
    );
    expect(window.location.search).not.toContain(DRILL_SETUP_PARAM);
  });

  it('промах по затемнению настройку не закрывает: отказ здесь только явный', async () => {
    
    await renderApp(drillSetupHref('INTUITION'));
    await screen.findByRole('button', { name: STR.drills.start });
    const overlay = document.querySelector('.bg-overlay');
    if (!overlay) throw new Error('Затемнения слоя нет');

    
    fireEvent.pointerDown(overlay);
    fireEvent.click(overlay);
    fireEvent.pointerDown(document.body);

    
    expect(screen.getByRole('button', { name: STR.drills.start })).toBeInTheDocument();
    expect(window.location.search).toContain(DRILL_SETUP_PARAM);
  });
});

describe('Дриллы: своя партия в «Ходе мастера»', () => {
  
  const GAME = `[Event "Своя партия"]
[White "Алехин, Александр"]
[Black "Капабланка, Хосе Рауль"]
[Result "1-0"]
[ECO "C90"]
[WhiteElo "2600"]
[BlackElo "2550"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 *`;

  it('поле есть у «Хода мастера» и нет у вида, который тренирует позицию', async () => {
    
    await renderApp(drillSetupHref('INTUITION'));

    
    expect(await screen.findByRole('button', { name: STR.drills.start })).toBeInTheDocument();
    expect(screen.queryByLabelText(STR.drills.customGame.label)).not.toBeInTheDocument();
  });

  it('со своей партией условия пула скрыты, сторона осталась, «любой» больше нет', async () => {
    
    await renderApp(drillSetupHref('GUESS'));

    
    expect(await screen.findByLabelText(STR.drills.openingLabel)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.drills.colors.any })).toBeInTheDocument();

    
    fireEvent.change(screen.getByLabelText(STR.drills.customGame.label), {
      target: { value: GAME },
    });

    
    
    expect(screen.queryByLabelText(STR.drills.openingLabel)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(STR.drills.playerLabel)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.drills.colors.any })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.drills.colors.w })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    
    expect(screen.getByText(STR.drills.customGame.hintActive)).toBeInTheDocument();
  });

  it('текст не партии — отказ в слое: текст остаётся, прогон не стартует', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('GUESS'));
    const field = await screen.findByLabelText(STR.drills.customGame.label);
    fireEvent.change(field, { target: { value: 'это не партия' } });

    
    await user.click(screen.getByRole('button', { name: STR.drills.start }));

    
    
    
    expect(await screen.findByRole('alert')).toHaveTextContent(
      STR.drills.customGame.errors.illegalMove,
    );
    expect(field).toHaveValue('это не партия');
    expect(screen.getByRole('button', { name: STR.drills.start })).toBeInTheDocument();
    expect(window.location.search).not.toContain(DRILL_PGN_PARAM);
  });

  it('партия без ходов за выбранную сторону — свой отказ, а не пустой прогон', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('GUESS'));
    fireEvent.change(await screen.findByLabelText(STR.drills.customGame.label), {
      target: { value: '1. e4 *' },
    });

    
    await user.click(screen.getByRole('button', { name: STR.drills.colors.b }));
    await user.click(screen.getByRole('button', { name: STR.drills.start }));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(
      STR.drills.customGame.errors.noMoves,
    );
    expect(window.location.search).not.toContain(DRILL_PGN_PARAM);
  });

  it('старт уносит партию и сторону в адрес, а режим оставляет одним', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('GUESS'));
    fireEvent.change(await screen.findByLabelText(STR.drills.customGame.label), {
      target: { value: GAME },
    });

    
    await user.click(screen.getByRole('button', { name: STR.drills.colors.b }));
    await user.click(screen.getByRole('button', { name: STR.drills.start }));

    
    
    await waitFor(() => expect(window.location.search).toContain(DRILL_PGN_PARAM));
    const params = new URLSearchParams(window.location.search);
    expect(params.get(DRILL_PGN_PARAM)).toBe(GAME);
    expect(params.get(DRILL_COLOR_PARAM)).toBe('b');
    expect(params.get(DRILL_MODE_QUERY_PARAM)).toBe('single');
  });
});

describe('Дриллы: фильтр пула', () => {
  
  
  
  
  const KARPOV = /Карпов, Анатолий/;

  it('фильтр приводит карточку именно этой партии', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single', { player: 'Карпов, Анатолий' }));
    await waitForBoard();

    
    expect(screen.getByText(STR.drills.filterLabel, { exact: false })).toHaveTextContent('Карпов');

    
    expect(screen.getAllByText(KARPOV).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Алехин/)).not.toBeInTheDocument();
  });

  it('дебют и игрок складываются в одно условие', async () => {
    
    await renderApp(
      drillRunHref('INTUITION', 'single', { family: 'QGD', player: 'Карпов, Анатолий' }),
    );
    await waitForBoard();

    
    expect(screen.getAllByText(KARPOV).length).toBeGreaterThan(0);
  });

  it('подсказки ECO берутся с клавиатуры, а Enter не уводит на прогон вместо выбора', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));
    const field = await screen.findByLabelText(STR.drills.openingLabel);

    
    await user.click(field);
    await user.click(screen.getByLabelText(STR.drills.playerLabel));

    
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    
    
    
    await user.click(field);
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{ArrowDown}{Enter}');

    
    
    expect(field).not.toHaveValue('');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(window.location.pathname).toBe(ROUTES.drillRun.replace(':kind', 'intuition'));
  });

  it('дебют из подсказок доезжает до прогона', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));

    
    await user.click(await screen.findByLabelText(STR.drills.openingLabel));
    await user.type(screen.getByLabelText(STR.drills.openingLabel), 'QGD');
    await user.click(await screen.findByRole('option', { name: /QGD$/ }));
    await user.click(screen.getByRole('button', { name: STR.drills.start }));
    await waitForBoard();

    
    expect(screen.getByText(STR.drills.filterLabel, { exact: false })).toHaveTextContent('QGD');

    
    expect(screen.getByText(KARPOV)).toBeInTheDocument();
    expect(screen.queryByText(/Алехин/)).not.toBeInTheDocument();
  });

  it('дебют из адреса виден в поле: возврат в слой настройки не теряет имя', async () => {
    
    await renderApp(`${drillSetupHref('INTUITION')}&family=Ruy%20Lopez`);

    
    expect(await screen.findByLabelText(STR.drills.openingLabel)).toHaveValue('Ruy Lopez');
  });

  it('точный игрок из подсказок доезжает до прогона', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));

    
    
    await user.click(await screen.findByLabelText(STR.drills.playerLabel));
    await user.type(screen.getByLabelText(STR.drills.playerLabel), 'Карпов');
    await user.click(await screen.findByRole('option', { name: /Карпов, Анатолий/ }));
    await user.click(screen.getByRole('button', { name: STR.drills.start }));
    await waitForBoard();

    
    expect(screen.getByText(STR.drills.filterLabel, { exact: false })).toHaveTextContent(
      'Карпов, Анатолий',
    );

    
    
    expect(screen.getByText(/Каспаров, Гарри/)).toBeInTheDocument();
    expect(screen.queryByText(/Алехин, Александр/)).not.toBeInTheDocument();
  });

  it('набранный текст без выбора подсказки фильтром не становится', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillSetupHref('INTUITION'));

    
    await user.type(await screen.findByLabelText(STR.drills.playerLabel), 'Карп');
    await user.click(screen.getByRole('button', { name: STR.drills.start }));
    await waitForBoard();

    
    
    expect(screen.queryByText(STR.drills.filterLabel, { exact: false })).not.toBeInTheDocument();
    expect(screen.getByText(/Алехин, Александр/)).toBeInTheDocument();
  });

  it('игрок из адреса виден в поле: возврат в слой настройки не теряет имя', async () => {
    
    await renderApp(
      `${drillSetupHref('INTUITION')}&player=${encodeURIComponent('Карпов, Анатолий')}`,
    );

    
    expect(await screen.findByLabelText(STR.drills.playerLabel)).toHaveValue('Карпов, Анатолий');
  });

  it('сторона сужает пул: «за чёрных» приводит карточку за чёрных', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single', { color: 'b' }));
    await waitForBoard();

    
    expect(screen.getByText(STR.drills.filterLabel, { exact: false })).toHaveTextContent(
      STR.drills.colorWords.b,
    );

    
    expect(screen.getByText(STR.board.turnBlack)).toBeInTheDocument();
    expect(screen.queryByText(STR.board.turnWhite)).not.toBeInTheDocument();
  });

  it('сторона без карточек названа в пустом пуле, а не «пул пройден»', async () => {
    
    await renderApp(drillRunHref('QUIET', 'single', { color: 'b' }));

    
    
    expect(
      await screen.findByText(`${STR.drills.emptyFiltered} «${STR.drills.colorWords.b}»`),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.drills.filterWiden })).toBeInTheDocument();
  });

  it('когда под фильтр ничего не подходит — говорим про фильтр, а не «пул пройден»', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single', { family: 'Sicilian Defense' }));

    
    
    expect(
      await screen.findByText(`${STR.drills.emptyFiltered} «Sicilian Defense»`),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.empty)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.drills.filterWiden })).toBeInTheDocument();
  });
});

describe('Дриллы: действия доски', () => {
  it('ряд действий есть и у карточки, хотя панели ходов в ней нет', async () => {
    
    
    await renderApp(drillRunHref('INTUITION', 'single'));
    await waitForBoard();

    
    
    const row = boardActions();
    expect(within(row).getByRole('button', { name: STR.board.flipAction })).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: STR.board.sound })).toBeInTheDocument();
  });
});
