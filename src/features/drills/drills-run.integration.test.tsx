import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { recordDrillAttempt } from '@/mocks/state/drills';
import { PERSONAS } from '@/test/personas';
import { nestedCards } from '@/test/nested-cards';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import type { EvalCategoryId } from './constants';
import { EVAL_CATEGORIES } from './constants';
import { drillKindHref, drillRunHref, IMPLEMENTED_DRILL_KINDS } from './constants';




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
  await screen.findByText(STR.drills.answerHint);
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

describe('Дриллы: INTUITION — один лучший ход', () => {
  it('засчитывает эталонный ход и показывает разбор', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single'));
    await waitForBoard();

    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();

    
    playMove('a1', 'a8');

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.drills.correct);
    expect(screen.getByText(new RegExp(STR.drills.expected))).toHaveTextContent('Ra8#');
  });

  it('на неверный ход без движка не пишет «ошибка», а показывает расхождение', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single'));
    await waitForBoard();

    
    playMove('a1', 'a2');

    
    const verdict = await screen.findByRole('alert');
    expect(verdict).toHaveTextContent(STR.drills.wrongUnchecked);
    expect(verdict).toHaveTextContent(STR.drills.verdict.unchecked);
    expect(verdict).not.toHaveTextContent(STR.drills.wrong);
    expect(screen.getByText(new RegExp(STR.drills.expected))).toHaveTextContent('Ra8#');
  });

  it('ведёт к следующей карточке кнопкой «Дальше»', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillRunHref('INTUITION', 'single'));
    await waitForBoard();
    playMove('a1', 'a8');

    
    await user.click(await screen.findByRole('button', { name: STR.drills.next }));

    
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect(screen.getByText(STR.drills.answerHint)).toBeInTheDocument();
  });

  it('«Пропустить» уходит пустым телом и даёт следующую карточку', async () => {
    
    const bodies: Record<string, unknown>[] = [];
    server.use(
      http.post('/api/v1/drills/:id/attempts', async ({ request, params }) => {
        const body = (await request.json()) as Record<string, unknown>;
        bodies.push(body);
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

    
    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toEqual({});
    expect(await screen.findByText(STR.drills.skippedCard)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.drills.next }));

    
    await waitFor(() => expect(screen.queryByText(STR.drills.skippedCard)).not.toBeInTheDocument());
    expect(screen.getByText(STR.drills.answerHint)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('Дриллы: QUIET — любой кандидат верен', () => {
  it('засчитывает ход из списка кандидатов и помечает его как свой', async () => {
    
    await renderApp(drillRunHref('QUIET', 'single'));
    await waitForBoard();

    
    playMove('d2', 'd3');

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.drills.correct);
    const candidates = screen.getByText(STR.drills.candidates).closest('div');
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
    expect(screen.getByText(new RegExp(STR.drills.evalPicked))).toBeInTheDocument();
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
    expect(screen.getByText(STR.drills.answerHint)).toBeInTheDocument();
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

    
    expect(await screen.findByText(STR.drills.setupTitle)).toBeInTheDocument();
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
  it('показывает четыре вида карточками и открывает прогон по ссылке', async () => {
    
    await renderApp(ROUTES.trainDrills);

    
    expect(await screen.findByText(STR.drills.kinds.INTUITION)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.kinds.GUESS)).toBeInTheDocument();

    
    
    for (const kind of IMPLEMENTED_DRILL_KINDS) {
      const card = screen.getAllByRole('link', { name: STR.drills.kinds[kind] })[0];
      expect(card).toHaveAttribute('href', drillKindHref(kind));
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

  it('вид узнаётся иконкой, а редакционный отмечен бейджем', async () => {
    
    await renderApp(ROUTES.trainDrills);
    await screen.findByText(STR.drills.kinds.GUESS);

    
    for (const kind of IMPLEMENTED_DRILL_KINDS) {
      const card = screen.getAllByRole('link', { name: STR.drills.kinds[kind] })[0];
      expect(card.querySelector('svg')).not.toBeNull();
    }

    
    
    const guess = screen.getAllByRole('link', { name: STR.drills.kinds.GUESS })[0];
    const quiet = screen.getAllByRole('link', { name: STR.drills.kinds.QUIET })[0];
    expect(guess).toHaveTextContent(STR.drills.editorialBadge);
    expect(quiet).not.toHaveTextContent(STR.drills.editorialBadge);
  });

  it('витрина держится компактной ширины: четыре вида не растягиваются на экран', async () => {
    
    await renderApp(ROUTES.trainDrills);
    await screen.findByText(STR.drills.kinds.INTUITION);

    
    
    const grid = screen.getByText(STR.drills.kinds.INTUITION).closest('ul');
    expect(grid?.className).toContain('max-w-5xl');
  });

  it('экран типа пишет точность и «решено X из Y»', async () => {
    
    recordDrillAttempt(PERSONAS.lite.userId, INTUITION_FIRST_ID, { correct: true });

    
    await renderApp(drillKindHref('INTUITION'));
    await screen.findByText(STR.drills.setupTitle);

    
    const description = screen.getByText(new RegExp(STR.drills.accuracy));
    expect(description).toHaveTextContent('100%');
    expect(description).toHaveTextContent(`${STR.drills.solved} 1 ${STR.drills.ofTotal} 1`);
  });
});

describe('Дриллы: экран вида', () => {
  it('узнаётся по иконке вида и говорит правила зачёта', async () => {
    
    await renderApp(drillKindHref('INTUITION'));

    
    
    const heading = await screen.findByRole('heading', {
      level: 1,
      name: STR.drills.kinds.INTUITION,
    });
    expect(screen.getByText(STR.drills.kindSummary.INTUITION)).toBeInTheDocument();
    expect(heading.closest('header')?.querySelector('svg')).not.toBeNull();

    
    expect(screen.getByText(STR.drills.kindRules.INTUITION.verdict)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.aboutTrain, { exact: false })).toBeInTheDocument();
    expect(screen.getByText(STR.drills.kindRules.INTUITION.train)).toBeInTheDocument();

    
    expect(screen.getByText(STR.drills.filterTitle)).toBeInTheDocument();
  });

  it('подпись идёт за выбранным режимом: одна карточка и спринт — разные прогоны', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillKindHref('INTUITION'));

    
    expect(await screen.findByText(STR.drills.modeHints.single)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.drills.modes.storm }));

    
    
    expect(screen.getByText(STR.drills.modeHints.stormTimed)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.modeHints.single)).not.toBeInTheDocument();
  });

  it('у вида без таймера спринт описан по карточкам: подпись не обещает лишнего', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillKindHref('QUIET'));

    
    await user.click(await screen.findByRole('button', { name: STR.drills.modes.storm }));

    
    expect(screen.getByText(STR.drills.modeHints.stormUntimed)).toBeInTheDocument();
  });

  it('у вида без режима нет выбора, зато есть бейдж «из партий мастеров»', async () => {
    
    await renderApp(drillKindHref('GUESS'));

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.drills.kinds.GUESS }),
    ).toBeInTheDocument();
    expect(screen.getByText(STR.drills.editorialBadge)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: STR.drills.modeLabel })).not.toBeInTheDocument();
  });

  it('нетронутому виду не показывает нули: попыток ещё нет', async () => {
    
    await renderApp(drillKindHref('QUIET'));

    
    expect(await screen.findByText(STR.drills.noAttemptsYet)).toBeInTheDocument();
  });
});

describe('Дриллы: фильтр пула', () => {
  
  
  
  
  const KARPOV = /Карпов, Анатолий/;

  it('фильтр приводит карточку именно этой партии', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single', { q: 'Карпов' }));
    await waitForBoard();

    
    expect(screen.getByText(STR.drills.filterLabel, { exact: false })).toHaveTextContent('Карпов');

    
    expect(screen.getByText(KARPOV)).toBeInTheDocument();
    expect(screen.queryByText(/Алехин/)).not.toBeInTheDocument();
  });

  it('в одном поле сходятся и открытие, и игрок', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single', { q: 'QGD Карпов' }));
    await waitForBoard();

    
    expect(screen.getByText(KARPOV)).toBeInTheDocument();
  });

  it('поле фильтра на экране типа доезжает до прогона', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillKindHref('INTUITION'));

    
    await user.type(await screen.findByLabelText(STR.drills.filterLabel), 'QGD Карпов');
    await user.click(screen.getByRole('button', { name: STR.drills.start }));
    await waitForBoard();

    
    expect(screen.getByText(KARPOV)).toBeInTheDocument();
  });

  it('подсказки ECO берутся с клавиатуры, а Enter не уводит на прогон вместо выбора', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillKindHref('INTUITION'));
    const field = await screen.findByLabelText(STR.drills.ecoLabel);

    
    await user.click(field);
    await user.keyboard('{Escape}');

    
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    
    await user.tab();
    await user.tab({ shift: true });
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{ArrowDown}{Enter}');

    
    
    expect(field).toHaveValue('A45');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(window.location.pathname).toBe(drillKindHref('INTUITION'));
  });

  it('фильтр из адреса виден в поле: возврат на экран типа не теряет строку', async () => {
    
    await renderApp(`${drillKindHref('INTUITION')}?q=QGD`);

    
    expect(await screen.findByLabelText(STR.drills.filterLabel)).toHaveValue('QGD');
  });

  it('семья ECO из подсказок доезжает до прогона', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillKindHref('INTUITION'));

    
    await user.click(await screen.findByLabelText(STR.drills.ecoLabel));
    await user.type(screen.getByLabelText(STR.drills.ecoLabel), 'D37');
    await user.click(await screen.findByRole('option', { name: /D37/ }));
    await user.click(screen.getByRole('button', { name: STR.drills.start }));
    await waitForBoard();

    
    expect(screen.getByText(STR.drills.filterLabel, { exact: false })).toHaveTextContent(
      STR.drills.ecoFamilies['D37'],
    );

    
    expect(screen.getByText(KARPOV)).toBeInTheDocument();
    expect(screen.queryByText(/Алехин/)).not.toBeInTheDocument();
  });

  it('семья из адреса видна в поле: возврат на экран типа не теряет код', async () => {
    
    await renderApp(`${drillKindHref('INTUITION')}?eco=B90`);

    
    expect(await screen.findByLabelText(STR.drills.ecoLabel)).toHaveValue('B90');
  });

  it('точный игрок из подсказок доезжает до прогона', async () => {
    
    const user = userEvent.setup();
    await renderApp(drillKindHref('INTUITION'));

    
    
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
    await renderApp(drillKindHref('INTUITION'));

    
    await user.type(await screen.findByLabelText(STR.drills.playerLabel), 'Карп');
    await user.click(screen.getByRole('button', { name: STR.drills.start }));
    await waitForBoard();

    
    
    expect(screen.queryByText(STR.drills.filterLabel, { exact: false })).not.toBeInTheDocument();
    expect(screen.getByText(/Алехин, Александр/)).toBeInTheDocument();
  });

  it('игрок из адреса виден в поле: возврат на экран типа не теряет имя', async () => {
    
    await renderApp(
      `${drillKindHref('INTUITION')}?player=${encodeURIComponent('Карпов, Анатолий')}`,
    );

    
    expect(await screen.findByLabelText(STR.drills.playerLabel)).toHaveValue('Карпов, Анатолий');
  });

  it('когда под фильтр ничего не подходит — говорим про фильтр, а не «пул пройден»', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single', { q: 'такого дебюта нет' }));

    
    
    expect(
      await screen.findByText(`${STR.drills.emptyFiltered} «такого дебюта нет»`),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.empty)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.drills.filterWiden })).toBeInTheDocument();
  });
});
