import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { CourseFilters } from '@/api/catalog';
import { CourseFilterPills } from '@/features/catalog/components/course-filter-pills';
import { STR } from '@/ui/strings';


describe('Фильтры курсов: пилюли у заголовка', () => {
  const noFilters: CourseFilters = {};

  it('«Все» нажата, пока ни одна ось не сужена', () => {
    
    render(<CourseFilterPills filters={noFilters} onChange={vi.fn()} />);

    
    expect(screen.getByRole('button', { name: STR.catalog.filtersAll })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      screen.getByRole('button', { name: STR.catalog.filterProgressStarted }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.catalog.filtersKinds })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.catalog.filtersButton })).toBeInTheDocument();
  });

  it('выбор «Платные» сужает тариф и показывает выбранное значение на пилюле', async () => {
    
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<CourseFilterPills filters={noFilters} onChange={onChange} />);

    
    await user.click(screen.getByRole('button', { name: STR.catalog.filterPremiumFree }));
    const menu = screen.getByRole('menu', { name: STR.catalog.filterPremiumFree });
    await user.click(
      within(menu).getByRole('menuitemradio', { name: STR.catalog.filterPremiumPaid }),
    );

    
    expect(onChange).toHaveBeenCalledWith({ premium: true });

    
    
    
    rerender(<CourseFilterPills filters={{ premium: true }} onChange={onChange} />);
    expect(screen.getByRole('button', { name: STR.catalog.filterPremiumPaid })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.catalog.filtersAll })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('«Все» снимает все фильтры разом', async () => {
    
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <CourseFilterPills
        filters={{ premium: false, kind: 'OPENING', inProgress: true }}
        onChange={onChange}
      />,
    );

    
    expect(screen.getByRole('button', { name: STR.catalog.filterPremiumFree })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: STR.catalog.filterProgressStarted }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.catalog.filtersAll })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    
    await user.click(screen.getByRole('button', { name: STR.catalog.filtersAll }));

    
    expect(onChange).toHaveBeenCalledWith({});
  });

  it('у бесплатного тира пилюли «Бесплатные» нет — платных курсов он не видит', () => {
    
    render(<CourseFilterPills filters={noFilters} onChange={vi.fn()} showPremium={false} />);

    
    expect(screen.queryByRole('button', { name: STR.catalog.filterPremiumFree })).toBeNull();
    expect(screen.getByRole('button', { name: STR.catalog.filtersKinds })).toBeInTheDocument();
  });

  it('«Фильтр» открывает тот же набор фильтров полями', async () => {
    
    const user = userEvent.setup();
    render(<CourseFilterPills filters={noFilters} onChange={vi.fn()} />);

    
    await user.click(screen.getByRole('button', { name: STR.catalog.filtersButton }));

    
    expect(
      await screen.findByRole('tablist', { name: STR.catalog.filterPremium }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: STR.catalog.filterProgress })).toBeInTheDocument();
  });
});
