import { Chess } from 'chess.js';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { CourseChapter, CoursePage, CourseVariation, VariationProgress } from '@/api/catalog';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { currentMove } from '@/test/analysis';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { server } from '@/test/setup-tests';
import { expectEmptyMoveList } from '@/test/move-list';
import { STR } from '@/ui/strings';
import { courseLine, type CourseLine, type CoursePly } from '@/features/catalog/utils/course-line';
import { MOBILE_PANEL_QUERY } from '@/features/board/hooks/use-is-mobile-panel';
import { courseChapterHref, courseLineHref } from '@/features/catalog/constants';



interface TrainerFixture {
  page: CoursePage;
  chapter: CourseChapter;
  variation: CourseVariation;
  
  keyIndex: number;
  keyMove: CoursePly;
  
  replyMove: CoursePly;
}


function trainerFixture(): TrainerFixture {
  for (const page of COURSE_PAGES) {
    for (const chapter of page.chapters) {
      for (const variation of chapter.variations) {
        const line = courseLine(variation, page.color);
        if (!line) continue;
        const plies = line.plies;
        const keyIndex = plies.findIndex((ply) => ply.key);
        const isOnlyKey = keyIndex >= 0 && plies.filter((ply) => ply.key).length === 1;
        const replyMove = plies[keyIndex + 1];
        if (isOnlyKey && replyMove && !replyMove.key) {
          return { page, chapter, variation, keyIndex, keyMove: plies[keyIndex], replyMove };
        }
      }
    }
  }
  throw new Error('В сидах нет вариации «ключевой ход и чужой ход после него»');
}

const FIXTURE = trainerFixture();


function trainerLine(): CourseLine {
  const line = courseLine(FIXTURE.variation, FIXTURE.page.color);
  if (!line) throw new Error('Линия фикстуры не собралась');
  return line;
}


function commentedLine(): {
  page: CoursePage;
  chapter: CourseChapter;
  variation: CourseVariation;
  
  line: CourseLine;
  comment: string;
} {
  for (const page of COURSE_PAGES) {
    for (const chapter of page.chapters) {
      for (const variation of chapter.variations) {
        const line = courseLine(variation, page.color);
        const comment = line?.plies.find((ply) => ply.comment)?.comment;
        if (line && comment) return { page, chapter, variation, line, comment };
      }
    }
  }
  throw new Error('В сидах нет линии с комментарием хода');
}


const TURN_HINT = new RegExp(`^(${STR.board.turnWhite}|${STR.board.turnBlack})$`);

function clickSquare(square: string) {
  const element = document.querySelector(`[data-square="${square}"]`);
  if (!element) throw new Error(`Клетка ${square} не найдена на доске`);
  fireEvent.click(element);
}


function playUci(uci: string) {
  clickSquare(uci.slice(0, 2));
  clickSquare(uci.slice(2, 4));
}


function legalDecoy(fen: string, correctUci: string): string {
  const game = new Chess(fen);
  const decoy = game
    .moves({ verbose: true })
    .find((move) => `${move.from}${move.to}${move.promotion ?? ''}` !== correctUci);
  if (!decoy) throw new Error('Нет легального хода-обманки для проверки ошибки');
  return `${decoy.from}${decoy.to}`;
}


function movesToggle(): HTMLElement {
  return (
    screen.queryByRole('button', { name: STR.trainer.hideMoves }) ??
    screen.getByRole('button', { name: STR.trainer.showMoves })
  );
}

function toggleReading(): void {
  fireEvent.click(movesToggle());
}


function stubMobilePanel(): () => void {
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    matches: query === MOBILE_PANEL_QUERY,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  return () => {
    if (original) window.matchMedia = original;
    else delete (window as { matchMedia?: unknown }).matchMedia;
  };
}


function boardSignature(): string {
  return Array.from(document.querySelectorAll('[data-square]'))
    .map(
      (cell) =>
        `${cell.getAttribute('data-square')}:${cell.querySelector('[data-piece]')?.getAttribute('data-piece') ?? ''}`,
    )
    .join('|');
}


function menu(): ReturnType<typeof within> {
  const node = document.querySelector('[data-course-nav]');
  if (!node) throw new Error('Дерево курса в меню не найдено');
  return within(node as HTMLElement);
}


function mockRequiredAttempts(count: number) {
  server.use(
    http.get(`/api/v1/catalog/courses/${FIXTURE.page.id}/settings`, () =>
      HttpResponse.json({ requiredAttempts: count }),
    ),
  );
}


function watchAttempts() {
  const bodies: unknown[] = [];
  server.use(
    http.post(
      `/api/v1/catalog/courses/${FIXTURE.page.id}/variations/${FIXTURE.variation.id}/attempts`,
      async ({ request }) => {
        bodies.push(await request.json());
        
        
        return HttpResponse.json({
          variationId: FIXTURE.variation.id,
          status: 'SCHEDULED',
          trainedCount: 1,
          independentSolves: 1,
        });
      },
    ),
  );
  return bodies;
}


function lineProgress(
  trainedCount: number,
  status: VariationProgress['status'] = 'LEARNING',
): VariationProgress {
  return {
    variationId: FIXTURE.variation.id,
    status,
    trainedCount,
    independentSolves: trainedCount,
    failures: 0,
  };
}


function mockLineProgress(trainedCount: number, status: VariationProgress['status'] = 'LEARNING') {
  server.use(
    http.get(`/api/v1/catalog/courses/${FIXTURE.page.id}/progress`, () =>
      HttpResponse.json({
        courseId: FIXTURE.page.id,
        learned: 1,
        total: FIXTURE.page.chapters.flatMap((chapter) => chapter.variations).length,
        due: 1,
        percent: 50,
        variations: [lineProgress(trainedCount, status)],
      }),
    ),
  );
}


function mockRepGraduates() {
  server.use(
    http.post(
      `/api/v1/catalog/courses/${FIXTURE.page.id}/variations/${FIXTURE.variation.id}/attempts`,
      () => HttpResponse.json(lineProgress(2, 'SCHEDULED')),
    ),
  );
}


async function startTrainer() {
  await renderApp(courseLineHref(FIXTURE.page.id, FIXTURE.chapter.id, FIXTURE.variation.id));
  await screen.findByRole('heading', { name: FIXTURE.variation.title });
}


async function startSolving() {
  await startTrainer();
  if (screen.queryByRole('button', { name: STR.trainer.hideMoves })) {
    toggleReading();
  }
}


function mockExerciseLine() {
  const variation: CourseVariation = { ...FIXTURE.variation, type: 'exercise' };
  server.use(
    http.get(`/api/v1/catalog/courses/${FIXTURE.page.id}/chapters/${FIXTURE.chapter.id}`, () =>
      HttpResponse.json({
        id: FIXTURE.chapter.id,
        courseId: FIXTURE.page.id,
        title: FIXTURE.chapter.title,
        description: FIXTURE.chapter.description ?? null,
        videoId: FIXTURE.chapter.videoId ?? null,
        video: FIXTURE.chapter.video ?? null,
        coverUrl: FIXTURE.chapter.coverUrl ?? null,
        variationCount: 1,
        learnedCount: 0,
        items: [{ ...variation, learned: null }],
        page: 1,
        pageSize: 20,
        total: 1,
      }),
    ),
  );
}


function mockQuizTiming(timing: 'IMMEDIATE' | 'AFTER_LEARN', autoNextRepetition = false) {
  server.use(
    http.get(`/api/v1/catalog/courses/${FIXTURE.page.id}/settings`, () =>
      HttpResponse.json({
        requiredAttempts: 2,
        quizTiming: timing,
        quizDepthMoves: null,
        autoNextRepetition,
      }),
    ),
  );
}

describe('Каталог: MoveTrainer спрашивает своё и доигрывает чужое', () => {
  it('спрашивает ключевой ход, а чужой ход показывает сам', async () => {
    
    await startSolving();

    
    expect(screen.getByText(/^Ход (белых|чёрных)$/)).toBeInTheDocument();
    expect(screen.getByText(TURN_HINT)).toBeInTheDocument();

    
    
    await expectEmptyMoveList();
    expect(screen.queryByText(FIXTURE.keyMove.san)).toBeNull();
    expect(screen.queryByText(FIXTURE.replyMove.san)).toBeNull();

    
    const trained = boardSignature();
    toggleReading();

    
    expect(screen.getByText(FIXTURE.keyMove.san)).toBeInTheDocument();
    expect(screen.getByText(FIXTURE.replyMove.san)).toBeInTheDocument();
    expect(boardSignature()).toBe(trained);

    
    toggleReading();
    await expectEmptyMoveList();

    
    playUci(FIXTURE.keyMove.uci);

    
    
    expect(await screen.findByText(STR.trainer.doneTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.trainer.donePerfect)).toBeInTheDocument();

    
    
    expect(await screen.findByText(FIXTURE.keyMove.san)).toBeInTheDocument();
    expect(screen.getByText(FIXTURE.replyMove.san)).toBeInTheDocument();

    
    toggleReading();

    
    
    expect(screen.queryByText(TURN_HINT)).not.toBeInTheDocument();
    
    expect(screen.getByRole('button', { name: STR.trainer.showMoves })).toBeInTheDocument();
  });

  it('в повторном проходе ошибка идёт в итог, и позиция не двигается', async () => {
    
    mockLineProgress(1);
    
    const before = courseLine(FIXTURE.variation, FIXTURE.page.color);
    const decoy = legalDecoy(before?.fen ?? '', FIXTURE.keyMove.uci);

    
    await startSolving();

    
    expect(screen.queryByRole('button', { name: STR.trainer.showMove })).toBeNull();

    
    const trained = boardSignature();
    playUci(decoy);

    
    
    
    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.session.wrongText);
    
    expect(await screen.findByTitle(STR.board.moveWrong)).toBeInTheDocument();
    await waitFor(() => expect(boardSignature()).not.toBe(trained));
    await waitFor(() => expect(boardSignature()).toBe(trained));
    toggleReading();
    expect(screen.getByText(FIXTURE.keyMove.san)).toBeInTheDocument();
    expect(screen.getByText(FIXTURE.replyMove.san)).toBeInTheDocument();
    expect(boardSignature()).toBe(trained);
    toggleReading();

    
    playUci(FIXTURE.keyMove.uci);

    
    expect(await screen.findByText(STR.trainer.doneTitle)).toBeInTheDocument();
    expect(screen.getByText(`${STR.trainer.doneMistakes}: 1`)).toBeInTheDocument();
    expect(screen.queryByText(STR.trainer.donePerfect)).toBeNull();
  });

  it('с автопереходом следующая линия открывается сама, без «Продолжить»', async () => {
    
    const index = FIXTURE.chapter.variations.findIndex((v) => v.id === FIXTURE.variation.id);
    const next = FIXTURE.chapter.variations[index + 1];
    expect(next).toBeDefined();
    mockLineProgress(1, 'SCHEDULED');
    mockRepGraduates();
    mockQuizTiming('IMMEDIATE', true);
    await startSolving();

    
    playUci(FIXTURE.keyMove.uci);

    
    expect(await screen.findByRole('heading', { name: next?.title })).toBeInTheDocument();
  });

  it('после прохода «Продолжить» ведёт на следующую линию главы', async () => {
    
    const index = FIXTURE.chapter.variations.findIndex((v) => v.id === FIXTURE.variation.id);
    const next = FIXTURE.chapter.variations[index + 1];
    expect(next).toBeDefined();
    mockLineProgress(2, 'SCHEDULED');
    mockRepGraduates();
    const user = userEvent.setup();
    await startSolving();

    
    playUci(FIXTURE.keyMove.uci);
    expect(await screen.findByText(STR.trainer.doneTitle)).toBeInTheDocument();

    
    
    
    const action = screen.getByRole('button', { name: STR.trainer.continue });
    expect(action.closest('[data-play-meta]')).not.toBeNull();
    expect(action.className).toContain('bg-good');
    await user.click(action);
    await waitFor(() => expect(window.location.search).toContain(`line=${next?.id}`));
  });

  it('в первом проходе ошибки не считаются: это знакомство с линией', async () => {
    
    mockLineProgress(0);
    const before = courseLine(FIXTURE.variation, FIXTURE.page.color);
    const decoy = legalDecoy(before?.fen ?? '', FIXTURE.keyMove.uci);

    
    await startSolving();

    
    playUci(decoy);
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.session.wrongText);

    
    playUci(FIXTURE.keyMove.uci);

    
    expect(await screen.findByText(STR.trainer.doneTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.trainer.donePerfect)).toBeInTheDocument();
    expect(screen.queryByText(STR.trainer.doneMistakes)).toBeNull();
  });

  it('«Показать ход» показывает ход и откатывает его — свой ход делаешь сам', async () => {
    
    mockLineProgress(0);
    await startSolving();
    const startSignature = boardSignature();

    
    fireEvent.click(screen.getByRole('button', { name: STR.trainer.showMove }));

    
    
    await waitFor(() => expect(boardSignature()).not.toBe(startSignature));
    await waitFor(() => expect(boardSignature()).toBe(startSignature));
    expect(screen.queryByText(STR.trainer.doneTitle)).toBeNull();

    
    playUci(FIXTURE.keyMove.uci);

    
    
    expect(await screen.findByText(STR.trainer.doneTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.trainer.doneHinted)).toBeInTheDocument();
    expect(screen.queryByText(STR.trainer.donePerfect)).toBeNull();
  });

  it('знакомство: ходы линии открыты сразу, кнопка их прячет и возвращает', async () => {
    
    mockQuizTiming('AFTER_LEARN');
    mockLineProgress(0);
    await startTrainer();

    
    
    
    expect(
      await screen.findByRole('heading', { name: FIXTURE.variation.title }),
    ).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: STR.trainer.hideMoves })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.trainer.showMoves })).toBeNull();
    expect(screen.getByText(FIXTURE.keyMove.san)).toBeInTheDocument();

    
    toggleReading();
    await expectEmptyMoveList();
    expect(screen.getByRole('button', { name: STR.trainer.showMoves })).toBeInTheDocument();

    
    
    
    expect(screen.queryByText(STR.trainer.firstPassNote)).toBeNull();

    
    toggleReading();

    
    expect(screen.getByText(FIXTURE.keyMove.san)).toBeInTheDocument();
  });

  it('теоретическую линию не спрашивают: открывается чтение и пояснение', async () => {
    
    const theory = COURSE_PAGES.flatMap((page) =>
      page.chapters.flatMap((chapter) =>
        chapter.variations
          .filter((variation) => variation.type === 'theoretic')
          .map((variation) => ({ page, chapter, variation })),
      ),
    )[0];
    expect(theory).toBeDefined();

    
    await renderApp(courseLineHref(theory!.page.id, theory!.chapter.id, theory!.variation.id));

    
    
    expect(await screen.findByText(STR.trainer.theoryNote)).toBeInTheDocument();
    expect(screen.queryByText(STR.trainer.doneTitle)).toBeNull();
    expect(screen.queryByRole('button', { name: STR.trainer.showMove })).toBeNull();
    
    expect(screen.getByText(/Испанская партия/u)).toBeInTheDocument();
  });

  it('задачу решают без прогонов: счётчика нет, подсказки хода нет, решение можно посмотреть', async () => {
    
    
    
    mockExerciseLine();
    mockLineProgress(0);
    await startTrainer();

    
    
    expect(screen.queryByText(STR.trainer.seriesTitle)).toBeNull();
    expect(screen.queryByRole('button', { name: STR.trainer.showMove })).toBeNull();
    const reveal = screen.getByRole('button', { name: STR.taskActions.reveal });

    
    expect(reveal.parentElement).toHaveClass('w-full');
    expect(reveal).toHaveClass('flex-1');

    
    
    const toggle = movesToggle();
    const list = document.querySelector('[data-move-list]');
    expect(list).not.toBeNull();
    expect(toggle.closest('[data-move-list]')).toBeNull();
    expect(toggle.parentElement).toBe(reveal.parentElement);
    expect(toggle).toHaveClass('flex-1');
    
    expect(
      (list as HTMLElement).compareDocumentPosition(toggle) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    
    await userEvent.setup().click(reveal);

    
    expect(await screen.findByText(STR.trainer.taskUnsolved)).toBeInTheDocument();
    expect(screen.getByText(STR.trainer.solutionShown)).toBeInTheDocument();
    
    expect(screen.getByText(FIXTURE.keyMove.san)).toBeInTheDocument();
  });

  it('на телефоне кнопка ходов остаётся в ряду действий, а не в панели', async () => {
    
    const restore = stubMobilePanel();
    try {
      
      await startTrainer();

      
      const toggle = movesToggle();
      expect(document.querySelector('[data-move-list]')).toBeNull();
      
      expect(toggle.parentElement).toHaveClass('flex-wrap');
      expect(toggle).toHaveClass('flex-1');
    } finally {
      restore();
    }
  });

  it('«сразу»: на первом проходе ходов не показываем и подсказки нет', async () => {
    
    
    mockQuizTiming('IMMEDIATE');
    mockLineProgress(0);
    await startTrainer();

    
    expect(await screen.findByRole('button', { name: STR.trainer.showMoves })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.trainer.hideMoves })).toBeNull();
    expect(screen.queryByText(STR.trainer.firstPassNote)).toBeNull();
    expect(screen.queryByRole('button', { name: STR.trainer.showMove })).toBeNull();
    await expectEmptyMoveList();
  });

  it('после линии перечитывает прогресс, а не всю страницу курса', async () => {
    
    await startSolving();

    
    const requests = watchRequests([`/catalog/courses/${FIXTURE.page.id}`]);

    
    playUci(FIXTURE.keyMove.uci);
    await screen.findByText(STR.trainer.doneTitle);

    
    await waitFor(() => {
      expect(requests.seen).toContain(`/catalog/courses/${FIXTURE.page.id}/progress`);
    });
    
    
    expect(requests.seen).not.toContain(`/catalog/courses/${FIXTURE.page.id}`);
    requests.stop();
  });

  it('проход линии без ошибок уходит на сервер: повтор засчитан', async () => {
    
    const bodies = watchAttempts();

    
    await startSolving();
    playUci(FIXTURE.keyMove.uci);
    await screen.findByText(STR.trainer.doneTitle);

    
    await waitFor(() => expect(bodies).toEqual([{ correct: true }]));
    
    
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('в панели линии видны проходы, а настроек курса в ней нет', async () => {
    
    mockRequiredAttempts(1);

    
    await startSolving();

    
    expect(await screen.findByText('0 / 1')).toBeInTheDocument();
    expect(screen.queryByText(STR.trainer.seriesHint)).toBeNull();

    
    
    const panelNode = document.querySelector('[data-play-panel]');
    if (!panelNode) throw new Error('Правая панель доски не найдена');
    const rightPanel = within(panelNode as HTMLElement);
    expect(rightPanel.queryByRole('tablist', { name: STR.courseReview.settingsTitle })).toBeNull();

    
    playUci(FIXTURE.keyMove.uci);
    await screen.findByText(STR.trainer.doneTitle);

    
    await waitFor(() => expect(screen.getByText('1 / 1')).toBeInTheDocument());
  });

  it('выход из линии ведёт к линиям главы и стоит в меню и до, и после прохода', async () => {
    
    await startSolving();
    expect(menu().getByRole('link', { name: STR.course.backToLines })).toBeInTheDocument();

    
    playUci(FIXTURE.keyMove.uci);
    await screen.findByText(STR.trainer.doneTitle);

    
    expect(menu().getByRole('link', { name: STR.course.backToLines })).toBeInTheDocument();

    
    
    fireEvent.click(menu().getByRole('link', { name: STR.course.backToLines }));

    
    await waitFor(() =>
      expect(window.location.pathname).toBe(courseChapterHref(FIXTURE.page.id, FIXTURE.chapter.id)),
    );
    await screen.findByRole('heading', { name: FIXTURE.chapter.title, level: 1 });
    expect(screen.queryByText(STR.trainer.doneTitle)).toBeNull();
  });
});

describe('Каталог: чтение линии курса', () => {
  it('кнопка открывает линию, клик по ходу ставит его позицию, выключение возвращает к тренировке', async () => {
    
    await startSolving();
    playUci(FIXTURE.keyMove.uci);
    await screen.findByText(STR.trainer.doneTitle);
    const trained = await waitFor(() => boardSignature());

    
    const firstSan = trainerLine().plies[0].san;
    fireEvent.click(screen.getByRole('button', { name: firstSan }));

    
    expect(currentMove()).toBe(firstSan);
    await waitFor(() => expect(boardSignature()).not.toBe(trained));

    
    toggleReading();

    
    await waitFor(() => expect(boardSignature()).toBe(trained));
    await expectEmptyMoveList();
  });

  it('в чтении линия листается кнопками и клавишами, а тренировка — нет', async () => {
    
    
    mockLineProgress(1);
    await startSolving();
    const line = trainerLine();

    
    expect(screen.queryByRole('button', { name: STR.gameHistory.nextMove })).toBeNull();

    
    toggleReading();

    
    const forward = screen.getByRole('button', { name: STR.gameHistory.nextMove });
    expect(forward).toBeEnabled();

    
    fireEvent.keyDown(window, { key: 'Home' });

    
    expect(currentMove()).toBeNull();
    expect(screen.getByRole('button', { name: STR.gameHistory.prevMove })).toBeDisabled();

    
    fireEvent.keyDown(window, { key: 'End' });

    
    expect(currentMove()).toBe(line.plies[line.plies.length - 1].san);
    expect(screen.getByRole('button', { name: STR.gameHistory.nextMove })).toBeDisabled();
  });

  it('в чтении доска ходов не принимает: линия не двигается', async () => {
    
    
    mockLineProgress(1);
    await startSolving();
    const line = trainerLine();
    toggleReading();
    fireEvent.keyDown(window, { key: 'Home' });
    await waitFor(() => expect(currentMove()).toBeNull());
    const shown = boardSignature();

    
    playUci(line.plies[0].uci);

    
    expect(currentMove()).toBeNull();
    expect(boardSignature()).toBe(shown);
  });

  it('в чтении видно всё содержимое линии — и до прохождения тоже', async () => {
    
    const seed = commentedLine();
    await renderApp(courseLineHref(seed.page.id, seed.chapter.id, seed.variation.id));
    await screen.findByRole('heading', { name: seed.variation.title });

    
    toggleReading();

    
    
    
    expect(screen.getByText(seed.line.plies[0].san)).toBeInTheDocument();
    expect(await screen.findByText(seed.comment)).toBeInTheDocument();

    
    toggleReading();

    
    expect(screen.queryByText(seed.comment)).toBeNull();
    await expectEmptyMoveList();
  });
});
