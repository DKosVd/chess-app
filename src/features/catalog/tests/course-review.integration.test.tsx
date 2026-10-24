import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Chess } from 'chess.js';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { server } from '@/test/setup-tests';
import { clickSquare } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { expectEmptyMoveList } from '@/test/move-list';
import { STR } from '@/ui/strings';
import { play } from '@/features/board/utils/chess-utils';
import { courseLine } from '@/features/catalog/utils/course-line';
import { courseHref, courseReviewHref } from '@/features/catalog/constants';




function seededCourse() {
  const page = COURSE_PAGES.find((item) => item.progress.variations.length > 0);
  if (!page) throw new Error('В сиде нет курса с прогрессом линий');
  return page;
}

const COURSE = seededCourse();

const LEARNING_LINE_ID = '11111111-1111-4111-8111-111111111113';

function lineById(variationId: string) {
  for (const chapter of COURSE.chapters) {
    const variation = chapter.variations.find((item) => item.id === variationId);
    if (variation) return variation;
  }
  throw new Error(`В курсе нет линии ${variationId}`);
}


function keyUci(variationId: string): string {
  const line = courseLine(lineById(variationId), COURSE.color);
  const key = line?.plies.find((ply) => ply.key);
  if (!key) throw new Error(`У линии ${variationId} нет ключевого хода`);
  return key.uci;
}


function playWrong(variationId: string): void {
  const line = courseLine(lineById(variationId), COURSE.color);
  if (!line) throw new Error(`Линия ${variationId} не собралась`);
  const key = line.plies.find((ply) => ply.key);
  if (!key) throw new Error(`У линии ${variationId} нет ключевого хода`);
  const before = line.plies[line.plies.indexOf(key) - 1];
  const position = before ? positionAfter(line, before.uci) : line.fen;
  const decoy = new Chess(position)
    .moves({ verbose: true })
    .find((move) => `${move.from}${move.to}${move.promotion ?? ''}` !== key.uci);
  if (!decoy) throw new Error(`Нет хода-обманки для линии ${variationId}`);

  for (const square of [decoy.from, decoy.to, key.uci.slice(0, 2), key.uci.slice(2, 4)]) {
    clickSquare(square);
  }
}


function positionAfter(line: NonNullable<ReturnType<typeof courseLine>>, uci: string): string {
  let fen = line.fen;
  for (const ply of line.plies) {
    const next = play(fen, ply.uci);
    if (!next) break;
    fen = next.fen;
    if (ply.uci === uci) break;
  }
  return fen;
}


function queueRow(variationId: string): HTMLElement {
  const href = courseReviewHref(COURSE.id, variationId);
  const row = screen.getAllByRole('link').find((link) => link.getAttribute('href') === href);
  if (!row) throw new Error(`В очереди нет строки линии ${variationId}`);
  return row;
}


function queueOrder(): string[] {
  const href = courseReviewHref(COURSE.id, '').replace('line=', 'line=');
  return screen
    .getAllByRole('link')
    .filter((link) => (link.getAttribute('href') ?? '').startsWith(href))
    .map((link) => (link.getAttribute('href') ?? '').split('line=')[1] ?? '');
}


function firstSan(variationId: string): string {
  const line = courseLine(lineById(variationId), COURSE.color);
  const first = line?.plies[0];
  if (!first) throw new Error(`У линии ${variationId} нет ходов`);
  return first.san;
}


function mockRequiredAttempts(count: number) {
  server.use(
    http.get(`/api/v1/catalog/courses/${COURSE.id}/settings`, () =>
      HttpResponse.json({ requiredAttempts: count }),
    ),
  );
}


function seriesBlock() {
  const box = screen.getByText(STR.trainer.seriesTitle).parentElement;
  if (!box) throw new Error('Блок серии не найден в панели тренажёра');
  return within(box);
}

describe('Каталог: повторение линий курса', () => {
  it('очередь показывает само-тесты впереди созревших', async () => {
    
    await renderApp(courseReviewHref(COURSE.id), { as: 'lite' });

    
    await waitFor(() => expect(queueOrder()).toHaveLength(2));
    expect(queueOrder()[0]).toBe(LEARNING_LINE_ID);
    expect(within(queueRow(LEARNING_LINE_ID)).getByText(STR.courseReview.status.LEARNING));
    expect(queueOrder()[1]?.length).toBeGreaterThan(0);
    expect(screen.getByText(STR.courseReview.status.READY)).toBeInTheDocument();
  });

  it('в повторении курса настроек нет: они живут на странице курса', async () => {
    
    await renderApp(courseReviewHref(COURSE.id), { as: 'lite' });
    await waitFor(() => expect(queueOrder()).toHaveLength(2));

    
    
    expect(screen.queryByRole('tablist', { name: STR.courseReview.settingsTitle })).toBeNull();
  });

  it('строка очереди открывает тренажёр линии, а выход возвращает к очереди', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseReviewHref(COURSE.id), { as: 'lite' });
    await waitFor(() => expect(queueOrder()).toHaveLength(2));

    
    await user.click(queueRow(LEARNING_LINE_ID));

    
    await expectEmptyMoveList();
    expect(screen.queryByText(STR.courseReview.queueTitle)).not.toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.courseReview.backToQueue }));

    
    await waitFor(() => expect(screen.getByText(STR.courseReview.queueTitle)).toBeInTheDocument());
    expect(queueOrder()).toHaveLength(2);
  });

  it('верный реп без ошибок уходит на сервер и выпускает линию из очереди', async () => {
    
    mockRequiredAttempts(1);
    await renderApp(`${courseReviewHref(COURSE.id)}`, { as: 'lite' });
    await waitFor(() => expect(queueOrder()).toHaveLength(2));

    
    const uci = keyUci(LEARNING_LINE_ID);
    fireEvent.click(queueRow(LEARNING_LINE_ID));
    await expectEmptyMoveList();
    clickSquare(uci.slice(0, 2));
    clickSquare(uci.slice(2, 4));
    await screen.findByText(STR.trainer.doneTitle);

    
    fireEvent.click(screen.getByRole('button', { name: STR.courseReview.backToQueue }));

    
    expect(await screen.findByText(STR.courseReview.resultSent)).toBeInTheDocument();
    await waitFor(() => expect(queueOrder()).toHaveLength(1));
  });

  it('линия показывает серию повторов и добирает её до нормы курса', async () => {
    
    
    await renderApp(courseReviewHref(COURSE.id, LEARNING_LINE_ID), { as: 'lite' });

    
    expect(await screen.findByText(STR.trainer.seriesTitle)).toBeInTheDocument();
    expect(seriesBlock().getByText('1 / 2')).toBeInTheDocument();
    expect(seriesBlock().getByText(STR.trainer.seriesHint)).toBeInTheDocument();
    
    
    expect(seriesBlock().queryByText(STR.trainer.seriesDone)).toBeNull();

    
    
    expect(screen.queryByRole('tablist', { name: STR.courseReview.settingsTitle })).toBeNull();

    
    const uci = keyUci(LEARNING_LINE_ID);
    await expectEmptyMoveList();
    clickSquare(uci.slice(0, 2));
    clickSquare(uci.slice(2, 4));
    await screen.findByText(STR.trainer.doneTitle);

    
    
    await waitFor(() =>
      expect(seriesBlock().getByText(STR.trainer.seriesDone)).toBeInTheDocument(),
    );
    
    
    expect(seriesBlock().queryByText(/^\d+ \/ \d+$/)).toBeNull();
  });

  it('на первом проходе (0 из n) ходы линии открыты сразу, глаз их прячет', async () => {
    
    
    server.use(
      http.get(`/api/v1/catalog/courses/${COURSE.id}/review`, () =>
        HttpResponse.json({
          items: [
            {
              variation: lineById(LEARNING_LINE_ID),
              progress: {
                variationId: LEARNING_LINE_ID,
                status: 'LEARNING',
                trainedCount: 0,
              },
            },
          ],
          page: 1,
          pageSize: 20,
          total: 1,
        }),
      ),
    );

    
    await renderApp(courseReviewHref(COURSE.id, LEARNING_LINE_ID), { as: 'lite' });

    
    
    expect(await screen.findByText(STR.trainer.seriesTitle)).toBeInTheDocument();
    expect(seriesBlock().getByText('0 / 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.trainer.showMoves })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText(firstSan(LEARNING_LINE_ID))).toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: STR.trainer.showMoves }));

    
    await expectEmptyMoveList();
  });

  it('вход в повторение виден и когда повторять нечего', async () => {
    
    const empty = COURSE_PAGES.find((page) => page.progress.variations.length === 0);
    if (!empty) throw new Error('В сиде нет курса без прогресса линий');
    const user = userEvent.setup();

    
    await renderApp(courseHref(empty.id), { as: 'lite' });

    
    expect(await screen.findByText(STR.courseReview.nothingDue)).toBeInTheDocument();

    
    await user.click(screen.getByRole('link', { name: STR.courseReview.open }));

    
    
    expect(await screen.findByText(STR.courseReview.queueEmpty)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: STR.courseReview.title })).toBeInTheDocument();
  });

  it('линия с ошибкой остаётся в очереди: серия сброшена', async () => {
    
    mockRequiredAttempts(1);
    await renderApp(courseReviewHref(COURSE.id), { as: 'lite' });
    await waitFor(() => expect(queueOrder()).toHaveLength(2));

    
    fireEvent.click(queueRow(LEARNING_LINE_ID));
    await expectEmptyMoveList();
    playWrong(LEARNING_LINE_ID);

    
    await screen.findByText(STR.trainer.doneTitle);
    fireEvent.click(screen.getByRole('button', { name: STR.courseReview.backToQueue }));

    
    expect(await screen.findByText(STR.courseReview.resultSent)).toBeInTheDocument();
    await waitFor(() => expect(queueOrder()).toHaveLength(2));
  });
});
