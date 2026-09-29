import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ReviewPage } from '@/api/review';
import { useReviewPanel } from './use-review';


const PAGE: ReviewPage = {
  items: [],
  page: 1,
  pageSize: 20,
  total: 40,
  duePlayNowCount: 0,
  learningPlayNowCount: 0,
  dueCount: 0,
  learningCount: 0,
};

vi.mock('@/api/review', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/api/review')>();
  return {
    ...actual,
    reviewApi: { ...actual.reviewApi, list: vi.fn(async () => PAGE) },
  };
});

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('Панель разбора: смена набора записей', () => {
  it('выбор вида записи возвращает список на первую страницу', () => {
    
    const { result } = renderHook(() => useReviewPanel('user-1'), { wrapper });
    act(() => result.current.setPage(2));
    expect(result.current.page).toBe(2);

    
    act(() => result.current.setKind('QUIET'));

    
    expect(result.current.kind).toBe('QUIET');
    expect(result.current.page).toBe(1);
  });

  it('смена фильтра очереди тоже возвращает на первую страницу', () => {
    
    const { result } = renderHook(() => useReviewPanel('user-1'), { wrapper });
    act(() => result.current.setPage(2));

    
    act(() => result.current.setFilter('ERRORS'));

    
    expect(result.current.filter).toBe('ERRORS');
    expect(result.current.page).toBe(1);
  });
});
