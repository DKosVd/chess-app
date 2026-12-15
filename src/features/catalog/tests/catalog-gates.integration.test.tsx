import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { COURSE_PAGES, CATALOG_COURSE_CARDS } from '@/mocks/data/catalog';
import { IDEA_ARCHIVE } from '@/mocks/data/ideas';
import { MASTER_GAMES } from '@/mocks/data/master-games';
import { renderApp } from '@/test/render-app';
import { fill } from '@/lib/fill';
import { formatPriceCents } from '@/lib/format-price';
import { STR } from '@/ui/strings';
import {
  FREE_IDEA_LIMIT,
  FREE_MASTER_GAME_LIMIT,
  catalogTabHref,
  courseHref,
  gameHref,
  ideaHref,
} from '@/features/catalog/constants';



const publishedCourses = CATALOG_COURSE_CARDS.filter((course) => course.status === 'PUBLISHED');
const publishedIdeas = IDEA_ARCHIVE.filter((idea) => idea.status === 'PUBLISHED');
const publishedGames = MASTER_GAMES.filter((game) => game.status === 'PUBLISHED');

const freeCourses = publishedCourses.filter((course) => !course.premium);
const premiumCourse = publishedCourses.find((course) => course.premium);


async function archiveSection() {
  const heading = await screen.findByRole('heading', {
    name: STR.catalog.ideasSection.archiveTitle,
  });
  const section = heading.closest('section');
  if (!section) throw new Error('Секция архива идей не найдена');
  
  await within(section).findByText(publishedIdeas[0].title);
  return within(section);
}


function catalogTab(tab: 'courses' | 'ideas' | 'games') {
  return catalogTabHref(tab);
}

describe('Каталог: прямой заход в просмотр по ссылке', () => {
  it('FREE: идея за лимитом тира — замок с путём к тарифам, а не просмотр', async () => {
    
    const locked = publishedIdeas.at(FREE_IDEA_LIMIT);
    if (!locked) throw new Error('В сидах меньше идей, чем лимит FREE');

    
    await renderApp(ideaHref(locked.id), { as: 'free' });

    
    expect(await screen.findByText(STR.catalog.gateTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.catalog.gateCta })).toBeInTheDocument();
    expect(document.querySelector('[data-board]')).toBeNull();
  });

  it('FREE: мастер-партия за лимитом тира — тот же замок', async () => {
    
    const locked = publishedGames.at(FREE_MASTER_GAME_LIMIT);
    if (!locked) throw new Error('В сидах меньше партий, чем лимит FREE');

    
    await renderApp(gameHref(locked.id), { as: 'free' });

    
    expect(await screen.findByText(STR.catalog.gateTitle)).toBeInTheDocument();
    expect(document.querySelector('[data-board]')).toBeNull();
  });

  it('LITE: та же идея открывается просмотром с доской', async () => {
    
    const idea = publishedIdeas.at(FREE_IDEA_LIMIT);
    if (!idea) throw new Error('В сидах меньше идей, чем лимит FREE');

    
    await renderApp(ideaHref(idea.id), { as: 'lite' });

    
    expect(await screen.findByRole('heading', { name: idea.title })).toBeInTheDocument();
    expect(screen.queryByText(STR.catalog.gateTitle)).not.toBeInTheDocument();
  });

  it('чужой адрес просмотра — честное «не найдено» с выходом к списку', async () => {
    
    await renderApp(ideaHref('00000000-0000-4000-8000-000000000000'), { as: 'lite' });

    
    expect(await screen.findByText(STR.catalog.notFoundTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.catalog.backToCatalog })).toBeInTheDocument();
  });
});

describe('Каталог: видимость по тиру', () => {
  it('FREE видит только бесплатные курсы — платных нет даже намёком', async () => {
    
    await renderApp('/catalog', { as: 'free' });
    await screen.findByText(freeCourses[0].title);

    
    expect(screen.getAllByRole('link', { name: new RegExp(STR.catalog.card.open) })).toHaveLength(
      freeCourses.length,
    );
    for (const course of publishedCourses.filter((c) => c.premium)) {
      expect(screen.queryByText(course.title)).not.toBeInTheDocument();
    }

    
    expect(screen.getByText(new RegExp(STR.catalog.liteHint))).toBeInTheDocument();

    
    const premiumPrice = premiumCourse
      ? formatPriceCents(premiumCourse.priceCents)?.replaceAll('\u00A0', ' ')
      : null;
    if (premiumPrice) expect(screen.queryByText(premiumPrice)).not.toBeInTheDocument();
  });

  it('LITE видит весь каталог курсов и платные в том числе', async () => {
    
    await renderApp('/catalog');
    await screen.findByText(freeCourses[0].title);

    
    expect(screen.getAllByRole('link', { name: new RegExp(STR.catalog.card.open) })).toHaveLength(
      publishedCourses.length,
    );
    if (premiumCourse) expect(screen.getByText(premiumCourse.title)).toBeInTheDocument();

    
    
    
    const price = premiumCourse
      ? formatPriceCents(premiumCourse.priceCents)?.replaceAll('\u00A0', ' ')
      : null;
    expect(price).not.toBeNull();
    if (price) expect(screen.getAllByText(price).length).toBeGreaterThanOrEqual(1);

    
    expect(screen.queryByText(new RegExp(STR.catalog.liteHint))).not.toBeInTheDocument();
  });

  it('FREE видит первые 5 мастер-партий, остальные скрыты', async () => {
    
    expect(publishedGames.length).toBeGreaterThan(FREE_MASTER_GAME_LIMIT);

    
    await renderApp(catalogTab('games'), { as: 'free' });
    await screen.findByText(publishedGames[0].title);

    
    expect(screen.getAllByRole('link', { name: STR.catalog.gamesSection.open })).toHaveLength(
      FREE_MASTER_GAME_LIMIT,
    );
    expect(
      screen.queryByText(publishedGames[FREE_MASTER_GAME_LIMIT].title),
    ).not.toBeInTheDocument();
  });

  it('LITE видит все мастер-партии из списка', async () => {
    
    await renderApp(catalogTab('games'));
    await screen.findByText(publishedGames[0].title);

    
    expect(screen.getAllByRole('link', { name: STR.catalog.gamesSection.open })).toHaveLength(
      publishedGames.length,
    );
    expect(screen.getByText(publishedGames[publishedGames.length - 1].title)).toBeInTheDocument();
  });

  it('FREE видит 3 идеи в архиве, четвёртая скрыта', async () => {
    
    expect(publishedIdeas.length).toBeGreaterThan(FREE_IDEA_LIMIT);

    
    await renderApp(catalogTab('ideas'), { as: 'free' });

    
    const archive = await archiveSection();
    expect(archive.getAllByRole('link', { name: STR.catalog.ideasSection.open })).toHaveLength(
      FREE_IDEA_LIMIT,
    );
    expect(archive.getByText(publishedIdeas[0].title)).toBeInTheDocument();
    expect(archive.queryByText(publishedIdeas[FREE_IDEA_LIMIT].title)).not.toBeInTheDocument();
  });
});

describe('Каталог: премиум-курс по прямой ссылке', () => {
  it('FREE получает мягкий гейт вместо содержимого курса', async () => {
    
    if (!premiumCourse) throw new Error('В сидах каталога нет платного курса');
    const page = COURSE_PAGES.find((candidate) => candidate.id === premiumCourse.id);
    if (!page) throw new Error('Нет страницы платного курса в сидах');

    
    await renderApp(courseHref(premiumCourse.id), { as: 'free' });

    
    
    expect(await screen.findByText(STR.course.premiumGateTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.course.premiumGateCta })).toBeInTheDocument();
    expect(screen.queryByText(page.chapters[0].title)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: `${STR.course.openChapter}: ${page.chapters[0].title}` }),
    ).not.toBeInTheDocument();
  });

  it('LITE открывает тот же курс с главами и кнопкой тренировки', async () => {
    
    if (!premiumCourse) throw new Error('В сидах каталога нет платного курса');
    const page = COURSE_PAGES.find((candidate) => candidate.id === premiumCourse.id);
    if (!page) throw new Error('Нет страницы платного курса в сидах');

    
    await renderApp(courseHref(premiumCourse.id));

    
    expect(
      await screen.findByRole('heading', { name: page.chapters[0].title, level: 3 }),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.course.premiumGateTitle)).not.toBeInTheDocument();

    
    const price = formatPriceCents(page.priceCents)?.replaceAll('\u00A0', ' ');
    expect(price).not.toBeNull();
    if (price) expect(screen.getByText(`${STR.course.metaPrice} — ${price}`)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: `${STR.course.openChapter}: ${page.chapters[0].title}` }),
    ).toBeInTheDocument();
  });
});


describe('Каталог: карточка курса — ссылка целиком', () => {
  it('клик по карточке ведёт на курс, отдельной кнопки «Открыть курс» нет', async () => {
    
    const course = publishedCourses[0];
    if (!course) throw new Error('В сидах каталога нет курсов');

    
    await renderApp('/catalog');
    const heading = await screen.findByRole('heading', { name: course.title });

    
    const card = screen.getByRole('link', { name: `${STR.catalog.card.open}: ${course.title}` });
    expect(card).toHaveAttribute('href', courseHref(course.id));
    expect(card).toContainElement(heading);

    
    expect(screen.queryByRole('button', { name: STR.catalog.card.open })).toBeNull();
  });

  it('ряд карточек не сжимает обложку: две колонки только при 30rem', async () => {
    
    const course = publishedCourses[0];
    if (!course) throw new Error('В сидах каталога нет курсов');

    
    await renderApp('/catalog');
    const link = await screen.findByRole('link', {
      name: `${STR.catalog.card.open}: ${course.title}`,
    });

    
    
    const list = link.closest('ul');
    expect(list?.className).toContain('minmax(min(30rem,100%),1fr)');
    const cover = link.querySelector<HTMLElement>('[data-cover]');
    expect(cover?.className).toContain('aspect-[4/3]');
    expect(cover?.querySelector('img')?.className).toContain('object-contain');

    
    const card = link.firstElementChild as HTMLElement;
    expect(card.className).toContain('hover:bg-surface-3');
    expect(card.className).toContain('hover:shadow-[var(--shadow-2)]');
  });

  it('на узком экране карточка — колонкой: обложка сверху во всю ширину', async () => {
    
    const course = publishedCourses[0];
    if (!course) throw new Error('В сидах каталога нет курсов');

    
    await renderApp('/catalog');
    const link = await screen.findByRole('link', {
      name: `${STR.catalog.card.open}: ${course.title}`,
    });

    
    
    const card = link.firstElementChild as HTMLElement;
    expect(card.className).toContain('flex-col');
    expect(card.className).toContain('sm:flex-row');
    const cover = card.querySelector<HTMLElement>('[data-cover]');
    expect(cover?.className).toContain('max-sm:w-full');
  });

  it('в фильтрах нет кнопки сброса и видимой подписи «Тип»', async () => {
    
    const course = publishedCourses[0];
    if (!course) throw new Error('В сидах каталога нет курсов');

    
    await renderApp('/catalog');
    await screen.findByRole('link', { name: `${STR.catalog.card.open}: ${course.title}` });

    
    
    expect(screen.queryByLabelText(STR.catalog.filterKind)).toBeNull();
    expect(screen.queryByRole('button', { name: STR.catalog.filtersReset })).toBeNull();
    expect(screen.getByRole('button', { name: STR.catalog.filtersAll })).toBeInTheDocument();
  });
});


describe('Каталог: страница курсов по макету', () => {
  it('заголовок страницы — «Курсы», вкладок каталога под ним нет', async () => {
    
    await renderApp('/catalog');

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.catalog.coursesTitle }),
    ).toBeInTheDocument();
    
    expect(screen.queryByRole('tablist', { name: STR.catalog.tabsAria })).toBeNull();
    expect(screen.getByRole('group', { name: STR.catalog.filtersLabel })).toBeInTheDocument();
  });

  it('прогресс карточки подписан одной строкой «Пройдено N%»', async () => {
    
    const course = publishedCourses[0];
    if (!course) throw new Error('В сидах каталога нет курсов');

    
    await renderApp('/catalog');
    const link = await screen.findByRole('link', {
      name: `${STR.catalog.card.open}: ${course.title}`,
    });

    
    
    const percent = within(link)
      .getByRole('progressbar', { name: STR.catalog.card.progressAria })
      .getAttribute('aria-valuenow');
    expect(percent).not.toBeNull();
    expect(
      within(link).getByText(fill(STR.catalog.card.progressPercent, { percent: percent ?? '' })),
    ).toBeInTheDocument();
  });

  it('раздел каталога выбирается подпунктом меню, и активный назван в адресе', async () => {
    
    await renderApp(catalogTab('ideas'));

    
    expect(screen.getByRole('button', { name: STR.nav.catalog })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    const ideas = screen.getByRole('link', { name: STR.catalog.ideasTitle });
    expect(ideas).toHaveAttribute('aria-current', 'page');
    expect(ideas).toHaveAttribute('href', catalogTab('ideas'));
    expect(screen.getByRole('link', { name: STR.catalog.masterGamesTitle })).not.toHaveAttribute(
      'aria-current',
    );
  });
});
