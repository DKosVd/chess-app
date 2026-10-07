import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CATALOG_COURSE_CARDS } from '@/mocks/data/catalog';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { COURSE_PAGES } from '@/mocks/data/catalog';



const PUBLISHED = CATALOG_COURSE_CARDS.filter((course) => course.status === 'PUBLISHED');


const FREE_TITLE = PUBLISHED.find((course) => !course.premium)?.title ?? '';
const PAID_TITLE = PUBLISHED.find((course) => course.premium)?.title ?? '';

const STARTED = COURSE_PAGES.find((course) => course.progress.percent > 0);
const STARTED_TITLE = PUBLISHED.find((course) => course.id === STARTED?.id)?.title ?? '';


const track = (label: string) => within(screen.getByRole('tablist', { name: label }));


const courseCards = () =>
  screen.queryAllByRole('link', { name: new RegExp(`^${STR.catalog.card.open}: `) });

describe('Каталог: фильтры курсов', () => {
  it('без фильтров список полный, а кнопки сброса нет', async () => {
    
    await renderApp('/catalog', { as: 'lite' });
    await waitFor(() => expect(courseCards()).toHaveLength(PUBLISHED.length));

    
    expect(screen.getByRole('tablist', { name: STR.catalog.filterPremium })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: STR.catalog.filtersReset }),
    ).not.toBeInTheDocument();
  });

  it('«Платные» оставляет платные курсы и запоминается в адресе', async () => {
    
    const user = userEvent.setup();
    await renderApp('/catalog', { as: 'lite' });
    await waitFor(() => expect(courseCards()).toHaveLength(PUBLISHED.length));

    
    await user.click(
      track(STR.catalog.filterPremium).getByRole('tab', {
        name: STR.catalog.filterPremiumPaid,
      }),
    );

    
    await waitFor(() =>
      expect(courseCards()).toHaveLength(PUBLISHED.filter((c) => c.premium).length),
    );
    expect(screen.getByText(PAID_TITLE)).toBeInTheDocument();
    expect(screen.queryByText(FREE_TITLE)).not.toBeInTheDocument();
    
    expect(window.location.search).toContain('premium=true');
    expect(screen.getByRole('button', { name: STR.catalog.filtersReset })).toBeInTheDocument();
  });

  it('«Начатые» показывает только то, что уже трогали', async () => {
    
    const user = userEvent.setup();
    await renderApp('/catalog', { as: 'lite' });
    await waitFor(() => expect(courseCards()).toHaveLength(PUBLISHED.length));

    
    await user.click(
      track(STR.catalog.filterProgress).getByRole('tab', {
        name: STR.catalog.filterProgressStarted,
      }),
    );

    
    await waitFor(() => expect(courseCards()).toHaveLength(1));
    expect(screen.getByText(STARTED_TITLE)).toBeInTheDocument();
  });

  it('тип курса сужает список выпадающим списком', async () => {
    
    const user = userEvent.setup();
    await renderApp('/catalog', { as: 'lite' });
    await waitFor(() => expect(courseCards()).toHaveLength(PUBLISHED.length));
    const endgame = PUBLISHED.filter((course) => course.kind === 'ENDGAME');

    
    await user.selectOptions(
      screen.getByRole('combobox', { name: STR.catalog.filterKind }),
      'ENDGAME',
    );

    
    await waitFor(() => expect(courseCards()).toHaveLength(endgame.length));
    expect(window.location.search).toContain('kind=ENDGAME');
  });

  it('пустой результат объясняет фильтр и даёт выход из него', async () => {
    
    const user = userEvent.setup();
    await renderApp('/catalog?tab=courses&inProgress=true&kind=OPENING', { as: 'lite' });

    
    
    expect(await screen.findByText(STR.catalog.filtersEmpty)).toBeInTheDocument();
    expect(screen.queryByText(STR.catalog.empty)).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: STR.catalog.filtersReset })).toHaveLength(1);

    
    await user.click(screen.getByRole('button', { name: STR.catalog.filtersReset }));

    
    await waitFor(() => expect(courseCards()).toHaveLength(PUBLISHED.length));
    expect(window.location.search).not.toContain('kind=');
  });

  it('смена фильтра возвращает список на первую страницу', async () => {
    
    const user = userEvent.setup();
    await renderApp('/catalog', { as: 'lite' });
    await waitFor(() => expect(courseCards()).toHaveLength(PUBLISHED.length));

    
    await user.click(
      track(STR.catalog.filterProgress).getByRole('tab', {
        name: STR.catalog.filterProgressFresh,
      }),
    );

    
    await waitFor(() =>
      expect(courseCards()).toHaveLength(PUBLISHED.filter((c) => c.id !== STARTED?.id).length),
    );
    expect(screen.queryByText(STARTED_TITLE)).not.toBeInTheDocument();
  });
});
