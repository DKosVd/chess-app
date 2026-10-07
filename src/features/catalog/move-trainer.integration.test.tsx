import { Chess } from 'chess.js';
import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { CourseChapter, CoursePage, CourseVariation } from '@/api/catalog';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { courseLine, type CoursePly } from './course-line';
import { courseHref, courseLineHref } from './constants';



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


function lineMove(san: string) {
  const chip = screen.getByText(san).closest('li');
  if (!chip) throw new Error(`Ход ${san} не найден в панели линии`);
  return within(chip);
}


function menu(): ReturnType<typeof within> {
  const node = document.querySelector('[data-course-nav]');
  if (!node) throw new Error('Дерево курса в меню не найдено');
  return within(node as HTMLElement);
}


async function startTrainer() {
  await renderApp(courseLineHref(FIXTURE.page.id, FIXTURE.chapter.id, FIXTURE.variation.id));
  await screen.findByRole('heading', { name: FIXTURE.variation.title });
}

describe('Каталог: MoveTrainer спрашивает своё и доигрывает чужое', () => {
  it('спрашивает ключевой ход, а чужой ход показывает сам', async () => {
    
    await startTrainer();

    
    expect(screen.getByText(/^Ход (белых|чёрных)$/)).toBeInTheDocument();

    
    expect(lineMove(FIXTURE.keyMove.san).getByText(STR.trainer.yourMove)).toBeInTheDocument();
    expect(lineMove(FIXTURE.replyMove.san).queryByText(STR.trainer.autoMove)).toBeNull();
    
    expect(screen.getByText(TURN_HINT)).toBeInTheDocument();

    
    playUci(FIXTURE.keyMove.uci);

    
    
    expect(await screen.findByText(STR.trainer.doneTitle)).toBeInTheDocument();
    expect(screen.queryByText(TURN_HINT)).not.toBeInTheDocument();
    expect(screen.getByText(STR.trainer.donePerfect)).toBeInTheDocument();
    expect(lineMove(FIXTURE.replyMove.san).getByText(STR.trainer.autoMove)).toBeInTheDocument();
  });

  it('на ошибку не двигает позицию: тот же ход ждут снова, ошибка идёт в итог', async () => {
    
    const before = courseLine(FIXTURE.variation, FIXTURE.page.color);
    const decoy = legalDecoy(before?.fen ?? '', FIXTURE.keyMove.uci);

    
    await startTrainer();

    
    playUci(decoy);

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.trainer.wrongText);
    expect(lineMove(FIXTURE.keyMove.san).getByText(STR.trainer.yourMove)).toBeInTheDocument();
    expect(lineMove(FIXTURE.replyMove.san).queryByText(STR.trainer.autoMove)).toBeNull();

    
    playUci(FIXTURE.keyMove.uci);

    
    expect(await screen.findByText(STR.trainer.doneTitle)).toBeInTheDocument();
    expect(screen.getByText(`${STR.trainer.doneMistakes}: 1`)).toBeInTheDocument();
    expect(screen.queryByText(STR.trainer.donePerfect)).toBeNull();
  });

  it('«Показать ход» продолжает линию, но не засчитывает её как «без ошибок»', async () => {
    
    await startTrainer();
    fireEvent.click(screen.getByRole('button', { name: STR.trainer.showMove }));

    
    expect(await screen.findByText(STR.trainer.doneTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.trainer.doneMistakes)).toBeInTheDocument();
    expect(screen.queryByText(STR.trainer.donePerfect)).toBeNull();
  });

  it('выход к курсу стоит в меню и до линии, и после неё', async () => {
    
    await startTrainer();
    expect(menu().getByRole('link', { name: STR.course.backToCourse })).toBeInTheDocument();

    
    playUci(FIXTURE.keyMove.uci);
    await screen.findByText(STR.trainer.doneTitle);

    
    expect(menu().getByRole('link', { name: STR.course.backToCourse })).toBeInTheDocument();

    
    fireEvent.click(menu().getByRole('link', { name: STR.course.backToCourse }));

    
    expect(window.location.pathname).toBe(courseHref(FIXTURE.page.id));
    await screen.findByRole('heading', { name: FIXTURE.page.title, level: 1 });
    expect(screen.queryByText(STR.trainer.doneTitle)).toBeNull();
    expect(screen.queryByText(STR.trainer.yourMove)).toBeNull();
  });
});
