import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { REQUIRED_ATTEMPTS_RANGE } from '@/api/catalog';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { clickSquare } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { courseLine } from './course-line';
import { courseHref, courseReviewHref } from './constants';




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


function attemptsTrack() {
  return within(screen.getByRole('tablist', { name: STR.courseReview.settingsTitle }));
}


function seriesBlock() {
  const box = screen.getByText(STR.trainer.seriesTitle).parentElement;
  if (!box) throw new Error('Блок серии не найден в панели тренажёра');
  return within(box);
}


function panel(): ReturnType<typeof within> {
  const node = document.querySelector('[data-play-panel]');
  if (!node) throw new Error('Правая панель доски не найдена');
  return within(node as HTMLElement);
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

  it('настройка серии: сохраняется и говорит об этом', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseReviewHref(COURSE.id), { as: 'lite' });
    await waitFor(() => expect(queueOrder()).toHaveLength(2));
    await waitFor(() =>
      expect(attemptsTrack().getByRole('tab', { name: '2' })).toHaveAttribute(
        'aria-selected',
        'true',
      ),
    );

    
    await user.click(attemptsTrack().getByRole('tab', { name: '1' }));

    
    
    expect(
      attemptsTrack()
        .getAllByRole('tab')
        .map((tab) => tab.textContent),
    ).toEqual(REQUIRED_ATTEMPTS_RANGE.map(String));

    
    expect(await screen.findByText(STR.courseReview.settingsSaved)).toBeInTheDocument();
    await waitFor(() =>
      expect(attemptsTrack().getByRole('tab', { name: '1' })).toHaveAttribute(
        'aria-selected',
        'true',
      ),
    );
  });

  it('строка очереди открывает тренажёр линии, а выход возвращает к очереди', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseReviewHref(COURSE.id), { as: 'lite' });
    await waitFor(() => expect(queueOrder()).toHaveLength(2));

    
    await user.click(queueRow(LEARNING_LINE_ID));

    
    expect(await screen.findByText(STR.trainer.movesHidden)).toBeInTheDocument();
    expect(screen.queryByText(STR.courseReview.queueTitle)).not.toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.courseReview.backToQueue }));

    
    await waitFor(() => expect(screen.getByText(STR.courseReview.queueTitle)).toBeInTheDocument());
    expect(queueOrder()).toHaveLength(2);
  });

  it('верный реп без ошибок уходит на сервер и выпускает линию из очереди', async () => {
    
    await renderApp(`${courseReviewHref(COURSE.id)}`, { as: 'lite' });
    await waitFor(() => expect(queueOrder()).toHaveLength(2));
    fireEvent.click(attemptsTrack().getByRole('tab', { name: '1' }));
    expect(await screen.findByText(STR.courseReview.settingsSaved)).toBeInTheDocument();

    
    const uci = keyUci(LEARNING_LINE_ID);
    fireEvent.click(queueRow(LEARNING_LINE_ID));
    await screen.findByText(STR.trainer.movesHidden);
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

    
    
    const track = panel().getByRole('tablist', { name: STR.courseReview.settingsTitle });
    expect(within(track).getAllByRole('tab')).toHaveLength(REQUIRED_ATTEMPTS_RANGE.length);

    
    const uci = keyUci(LEARNING_LINE_ID);
    await screen.findByText(STR.trainer.movesHidden);
    clickSquare(uci.slice(0, 2));
    clickSquare(uci.slice(2, 4));
    await screen.findByText(STR.trainer.doneTitle);

    
    
    await waitFor(() => expect(seriesBlock().getByText('2 / 2')).toBeInTheDocument());
    expect(seriesBlock().getByText(STR.trainer.seriesDone)).toBeInTheDocument();
  });

  it('вход в повторение виден и когда повторять нечего: там настройка серии', async () => {
    
    const empty = COURSE_PAGES.find((page) => page.progress.variations.length === 0);
    if (!empty) throw new Error('В сиде нет курса без прогресса линий');
    const user = userEvent.setup();

    
    await renderApp(courseHref(empty.id), { as: 'lite' });

    
    expect(await screen.findByText(STR.courseReview.nothingDue)).toBeInTheDocument();

    
    await user.click(screen.getByRole('link', { name: STR.courseReview.open }));

    
    
    expect(await screen.findByText(STR.courseReview.queueEmpty)).toBeInTheDocument();
    expect(
      screen.getByRole('tablist', { name: STR.courseReview.settingsTitle }),
    ).toBeInTheDocument();
  });

  it('линия с ошибкой остаётся в очереди: серия сброшена', async () => {
    
    await renderApp(courseReviewHref(COURSE.id), { as: 'lite' });
    await waitFor(() => expect(queueOrder()).toHaveLength(2));
    fireEvent.click(attemptsTrack().getByRole('tab', { name: '1' }));
    expect(await screen.findByText(STR.courseReview.settingsSaved)).toBeInTheDocument();

    
    fireEvent.click(queueRow(LEARNING_LINE_ID));
    await screen.findByText(STR.trainer.movesHidden);
    fireEvent.click(screen.getByRole('button', { name: STR.trainer.showMove }));

    
    await screen.findByText(STR.trainer.doneTitle);
    fireEvent.click(screen.getByRole('button', { name: STR.courseReview.backToQueue }));

    
    expect(await screen.findByText(STR.courseReview.resultSent)).toBeInTheDocument();
    await waitFor(() => expect(queueOrder()).toHaveLength(2));
  });
});
