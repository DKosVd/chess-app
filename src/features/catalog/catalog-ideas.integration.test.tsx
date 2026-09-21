import { HttpResponse, http } from 'msw';
import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SolutionNode, SolutionTree } from '@/api/session';
import { viewTreeFromPgn } from '@/features/board/solution';
import { withStartTag } from '@/features/catalog/course-line';
import { IDEA_ARCHIVE } from '@/mocks/data/ideas';
import { MASTER_GAMES } from '@/mocks/data/master-games';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { todayIso } from './use-catalog-ideas';




function treeOf(source: { pgn: string; fen: string }): SolutionTree {
  const line = viewTreeFromPgn(withStartTag(source.pgn, source.fen));
  if (!line) throw new Error('Линия сида не собралась');
  return line.tree;
}

const publishedIdeas = IDEA_ARCHIVE.filter((idea) => idea.status === 'PUBLISHED');
const publishedGames = MASTER_GAMES.filter((game) => game.status === 'PUBLISHED');


const TURN_HINT = new RegExp(`^(${STR.board.turnWhite}|${STR.board.turnBlack})$`);


function publishNoIdeaToday() {
  server.use(
    http.get('/api/v1/catalog/ideas/today', () => new HttpResponse(null, { status: 404 })),
  );
}


function publishIdeaToday(over: Partial<(typeof publishedIdeas)[number]> = {}) {
  const idea = { ...publishedIdeas[0], date: todayIso(), ...over };
  server.use(http.get('/api/v1/catalog/ideas/today', () => HttpResponse.json(idea)));
  return idea;
}

async function openCatalogTab(tab: string) {
  fireEvent.click(await screen.findByRole('tab', { name: tab }));
}


async function openCardWithTitle(title: string, linkName: string) {
  const titleElement = await screen.findByText(title);
  const card = titleElement.closest('li');
  if (!card) throw new Error(`Карточка «${title}» не найдена`);
  fireEvent.click(within(card).getByRole('link', { name: linkName }));
}


function walkToFirstBranch(root: SolutionNode[]) {
  const passed: SolutionNode[] = [];
  let options = root;
  while (options.length === 1) {
    passed.push(options[0]);
    options = options[0].children ?? [];
  }
  return { passed, options };
}

describe('Каталог: идея дня', () => {
  it('без публикации на сегодня показывает спокойный текст и отправляет в архив', async () => {
    
    await publishNoIdeaToday();

    
    await renderApp(ROUTES.catalog);
    await openCatalogTab(STR.catalog.ideasTitle);

    
    expect(await screen.findByText(STR.catalog.ideaDay.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.catalog.ideaDay.emptyText)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: STR.catalog.ideaDay.archiveCta }));

    
    expect(
      screen.getByRole('heading', { name: STR.catalog.ideasSection.archiveTitle }),
    ).toBeInTheDocument();
    expect(await screen.findByText(publishedIdeas[0].title)).toBeInTheDocument();
  });

  it('опубликованную идею открывает как дерево: главная линия и боковые варианты', async () => {
    
    const idea = await publishIdeaToday();
    const [mainMove, sideMove] = treeOf(idea).rootChildren;

    
    await renderApp(ROUTES.catalog);
    await openCatalogTab(STR.catalog.ideasTitle);
    await screen.findAllByText(idea.title);
    fireEvent.click(screen.getAllByRole('link', { name: STR.catalog.ideaDay.open })[0]);

    
    
    expect(await screen.findByText(/^Ход (белых|чёрных)$/)).toBeInTheDocument();
    
    expect(screen.getByText(STR.gameHistory.title)).toBeInTheDocument();
    
    expect(screen.getByText(TURN_HINT)).toBeInTheDocument();
    expect(screen.getByText(mainMove.san ?? mainMove.uciMove)).toBeInTheDocument();
    expect(screen.getByText(STR.treeViewer.mainBadge)).toBeInTheDocument();
    expect(screen.getByText(sideMove.san ?? sideMove.uciMove)).toBeInTheDocument();

    
    fireEvent.click(screen.getByText(sideMove.san ?? sideMove.uciMove));

    
    expect(
      screen.getByRole('button', { name: sideMove.san ?? sideMove.uciMove, current: 'step' }),
    ).toBeInTheDocument();
    expect(screen.getByText(STR.treeViewer.atEnd)).toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));

    
    expect(screen.queryByRole('button', { current: 'step' })).not.toBeInTheDocument();
    expect(screen.getByText(mainMove.san ?? mainMove.uciMove)).toBeInTheDocument();

    
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getAllByRole('button', { current: 'step' })).toHaveLength(1);
    fireEvent.keyDown(window, { key: 'Home' });
    expect(screen.queryByRole('button', { current: 'step' })).not.toBeInTheDocument();
  });
  it('запись без разобранных ходов — не пустой просмотрщик, а честное состояние', async () => {
    
    
    const idea = publishIdeaToday({ pgn: '' });
    server.use(http.get('/api/v1/catalog/ideas', () => HttpResponse.json([idea])));

    
    await renderApp(ROUTES.catalog);
    await openCatalogTab(STR.catalog.ideasTitle);
    
    await screen.findAllByText(idea.title);
    fireEvent.click(screen.getAllByRole('link', { name: STR.catalog.ideaDay.open })[0]);

    
    expect(await screen.findByText(STR.treeViewer.noLine)).toBeInTheDocument();
    expect(
      await screen.findByRole('link', { name: `← ${STR.catalog.backToCatalog}` }),
    ).toBeInTheDocument();
  });
});

describe('Каталог: просмотр мастер-партии', () => {
  it('листает главную линию и даёт выбрать боковой вариант', async () => {
    
    const game = publishedGames[0];
    const { passed, options } = walkToFirstBranch(treeOf(game).rootChildren);
    const [mainMove, sideMove] = options;

    
    await renderApp(ROUTES.catalog);
    await openCatalogTab(STR.catalog.masterGamesTitle);
    await openCardWithTitle(game.title, STR.catalog.gamesSection.open);

    
    expect(await screen.findByText(passed[0].san ?? passed[0].uciMove)).toBeInTheDocument();
    expect(screen.getByText(STR.treeViewer.mainBadge)).toBeInTheDocument();

    
    for (const move of passed) {
      fireEvent.click(screen.getByText(move.san ?? move.uciMove));
    }

    
    const lastMove = passed[passed.length - 1];
    expect(
      screen.getByRole('button', { name: lastMove.san ?? lastMove.uciMove, current: 'step' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button', { current: 'step' })).toHaveLength(1);

    
    expect(screen.getByText(mainMove.san ?? mainMove.uciMove)).toBeInTheDocument();
    expect(screen.getByText(sideMove.san ?? sideMove.uciMove)).toBeInTheDocument();

    
    fireEvent.click(screen.getByText(sideMove.san ?? sideMove.uciMove));

    
    expect(
      screen.getByRole('button', { name: sideMove.san ?? sideMove.uciMove, current: 'step' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: passed[0].san ?? passed[0].uciMove }),
    ).toBeInTheDocument();
  });
});
