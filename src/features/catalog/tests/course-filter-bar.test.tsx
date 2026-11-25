import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CourseFilterBar } from '@/features/catalog/components/course-filter-bar';
import { STR } from '@/ui/strings';


describe('Фильтры курсов: тариф виден тому, кому есть что фильтровать', () => {
  const filters = {};

  it('у платного тира сегмент «Тариф» на месте', () => {
    
    render(<CourseFilterBar filters={filters} onChange={vi.fn()} />);

    
    expect(screen.getByRole('tablist', { name: STR.catalog.filterPremium })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: STR.catalog.filterPremiumPaid })).toBeInTheDocument();
  });

  it('у бесплатного — нет ни сегмента «Тариф», ни его значений', () => {
    
    render(<CourseFilterBar filters={filters} onChange={vi.fn()} showPremium={false} />);

    
    expect(screen.queryByRole('tablist', { name: STR.catalog.filterPremium })).toBeNull();
    expect(screen.queryByRole('tab', { name: STR.catalog.filterPremiumPaid })).toBeNull();
    expect(screen.getByRole('tablist', { name: STR.catalog.filterProgress })).toBeInTheDocument();
  });
});
