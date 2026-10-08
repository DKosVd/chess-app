import { HttpResponse, delay, http } from 'msw';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SolutionNode, SolutionTree } from '@/api/session';
import { useBoardExtrasStore, BOARD_EXTRAS_KEY } from '@/features/board/board-extras-store';
import { viewTreeFromPgn } from '@/features/board/solution';
import { withStartTag } from '@/features/catalog/course-line';
import { IDEA_ARCHIVE } from '@/mocks/data/ideas';
import { MASTER_GAMES } from '@/mocks/data/master-games';
import { DEMO_VIDEO_URL, demoVideo } from '@/mocks/data/videos';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { videoSrcs } from '@/test/video';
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


function moveList(): HTMLElement {
  const list = screen
    .getAllByRole('list')
    .find((element) => element.querySelector('[data-node-id]'));
  if (!list) throw new Error('Список ходов не найден');
  return list;
}


function stepButton(node: SolutionNode): HTMLElement {
  const button = moveList().querySelector<HTMLElement>(`[data-node-id="${node.id}"]`);
  if (!button) throw new Error(`Ход ${node.san ?? node.uciMove} не найден в списке`);
  return button;
}

describe('Каталог: идея дня', () => {
  
  
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('без публикации на сегодня показывает спокойный текст и отправляет в архив', async () => {
    
    await publishNoIdeaToday();

    
    await renderApp(ROUTES.catalog);
    await openCatalogTab(STR.catalog.ideasTitle);

    
    expect(await screen.findByText(STR.catalog.ideaDay.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.catalog.ideaDay.emptyText)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    fireEvent.click(screen.getByRole('button', { name: STR.catalog.ideaDay.archiveCta }));

    
    expect(
      screen.getByRole('heading', { name: STR.catalog.ideasSection.archiveTitle }),
    ).toBeInTheDocument();
    expect(await screen.findByText(publishedIdeas[0].title)).toBeInTheDocument();

    
    
    expect(document.activeElement).toBe(document.getElementById('catalog-ideas-archive'));
    expect(scroll).toHaveBeenCalled();
  });

  it('при системной настройке «меньше движения» прыгает к архиву без плавности', async () => {
    
    await publishNoIdeaToday();
    vi.stubGlobal(
      'matchMedia',
      (query: string) =>
        ({
          matches: query.includes('prefers-reduced-motion'),
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    await renderApp(ROUTES.catalog);
    await openCatalogTab(STR.catalog.ideasTitle);
    await screen.findByText(STR.catalog.ideaDay.emptyTitle);

    
    fireEvent.click(screen.getByRole('button', { name: STR.catalog.ideaDay.archiveCta }));

    
    expect(scroll).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
  });

  it('опубликованную идею открывает как дерево: главная линия и боковые варианты', async () => {
    
    const idea = await publishIdeaToday();
    const [mainMove, sideMove] = treeOf(idea).rootChildren;

    
    await renderApp(ROUTES.catalog);
    await openCatalogTab(STR.catalog.ideasTitle);
    await screen.findAllByText(idea.title);
    fireEvent.click(screen.getAllByRole('link', { name: STR.catalog.ideaDay.open })[0]);

    
    
    expect(await screen.findByText(/^Ход (белых|чёрных)$/)).toBeInTheDocument();
    
    expect(await screen.findByRole('list', { name: STR.gameHistory.title })).toBeInTheDocument();
    
    expect(screen.getByText(TURN_HINT)).toBeInTheDocument();
    expect(stepButton(mainMove)).toBeInTheDocument();
    expect(stepButton(sideMove)).toBeInTheDocument();

    
    fireEvent.click(stepButton(sideMove));

    
    expect(stepButton(sideMove)).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('button', { name: STR.gameHistory.nextMove })).toBeDisabled();

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));

    
    expect(screen.queryByRole('button', { current: 'step' })).not.toBeInTheDocument();
    expect(stepButton(mainMove)).toBeInTheDocument();

    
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

    
    
    await screen.findByRole('list', { name: STR.gameHistory.title });
    expect(stepButton(passed[0])).toBeInTheDocument();

    
    for (const move of passed) fireEvent.click(stepButton(move));

    
    const lastMove = passed[passed.length - 1];
    expect(stepButton(lastMove)).toHaveAttribute('aria-current', 'step');
    expect(screen.getAllByRole('button', { current: 'step' })).toHaveLength(1);

    
    expect(stepButton(mainMove)).toBeInTheDocument();
    expect(stepButton(sideMove)).toBeInTheDocument();

    
    fireEvent.click(stepButton(sideMove));

    
    expect(stepButton(sideMove)).toHaveAttribute('aria-current', 'step');
    expect(stepButton(passed[0])).toBeInTheDocument();
  });

  it('видео идеи открывается в модальном окне по клику на превью', async () => {
    
    const idea = await publishIdeaToday({ videoId: DEMO_VIDEO_URL });

    
    await renderApp(ROUTES.catalog);
    await openCatalogTab(STR.catalog.ideasTitle);
    await screen.findAllByText(idea.title);
    fireEvent.click(screen.getAllByRole('link', { name: STR.catalog.ideaDay.open })[0]);

    
    
    expect(await screen.findByText(STR.video.titles.idea)).toBeInTheDocument();
    expect(videoSrcs()).toEqual([]);

    
    fireEvent.click(screen.getByRole('button', { name: STR.video.watch }));

    
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(STR.video.titles.idea)).toBeInTheDocument();
    expect(videoSrcs()).toEqual([DEMO_VIDEO_URL]);
  });
  it('разделённый экран: доска слева, видео играет сверху, ходы снизу', async () => {
    
    useBoardExtrasStore.setState({ split: false });
    localStorage.removeItem(BOARD_EXTRAS_KEY);
    const idea = await publishIdeaToday({ videoId: DEMO_VIDEO_URL });
    await renderApp(ROUTES.catalog);
    await openCatalogTab(STR.catalog.ideasTitle);
    await screen.findAllByText(idea.title);
    fireEvent.click(screen.getAllByRole('link', { name: STR.catalog.ideaDay.open })[0]);
    await screen.findByText(STR.video.titles.idea);

    
    const splitButton = () => screen.getByRole('button', { name: STR.board.split });
    expect(splitButton()).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(splitButton());

    
    
    
    expect(splitButton()).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('[data-play-split]')).not.toBeNull();
    const player = document.querySelector('video');
    const panel = document.querySelector<HTMLElement>('[data-play-panel]');
    if (!player || !panel) throw new Error('В режиме должны быть кадр и панель ходов');
    expect(player.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(panel).getByRole('list')).toBeInTheDocument();
    expect(videoSrcs()).toEqual([DEMO_VIDEO_URL]);
    
    expect(screen.queryByRole('button', { name: STR.video.watch })).toBeNull();
    
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBe('{"split":true}');
    
    
    expect(screen.getByRole('complementary')).toHaveAttribute('data-state', 'collapsed');
    
    fireEvent.click(screen.getByRole('button', { name: STR.shell.toggle }));
    expect(screen.getByRole('complementary')).toHaveAttribute('data-state', 'expanded');

    
    fireEvent.click(splitButton());
    expect(document.querySelector('[data-play-split]')).toBeNull();
    expect(screen.getByRole('button', { name: STR.video.watch })).toBeInTheDocument();
  });

  it('просроченная ссылка видео не превращает просмотр в вечную перезагрузку', async () => {
    
    
    
    
    
    const idea = publishedIdeas.find((item) => item.pgn.trim() !== '')!;
    const expired = Math.floor(Date.now() / 1000) - 10;
    let requests = 0;
    server.use(
      http.get('/api/v1/catalog/ideas', () => {
        requests += 1;
        return HttpResponse.json([
          {
            ...idea,
            video: {
              ...demoVideo(),
              url: `https://cdn.example/idea-v${requests}.mp4`,
              expiresAtEpochSeconds: expired,
            },
          },
        ]);
      }),
      http.get('/api/v1/catalog/ideas/today', () => new HttpResponse(null, { status: 404 })),
    );

    
    await renderApp(`/catalog/ideas/${idea.id}`, { as: 'lite' });
    fireEvent.click(await screen.findByRole('button', { name: STR.video.watch }));

    
    
    await waitFor(() => expect(videoSrcs().length).toBeGreaterThan(0));
    await waitFor(() => expect(requests).toBeGreaterThan(1));
    expect(requests).toBeLessThanOrEqual(3);
  });
  it('просмотр не ждёт «идею дня»: её отсутствие на дату — не загрузка', async () => {
    
    const idea = publishedIdeas.find((item) => item.pgn.trim() !== '')!;
    let archiveRequests = 0;
    server.use(
      http.get('/api/v1/catalog/ideas', () => {
        archiveRequests += 1;
        return HttpResponse.json([idea]);
      }),
      
      http.get('/api/v1/catalog/ideas/today', async () => {
        await delay(120);
        return new HttpResponse(null, { status: 404 });
      }),
    );

    
    await renderApp(`/catalog/ideas/${idea.id}`, { as: 'lite' });

    
    expect(await screen.findByText(idea.title)).toBeInTheDocument();
    expect(archiveRequests).toBe(1);

    
    expect(screen.queryByText(STR.common.loading)).not.toBeInTheDocument();
  });
});
