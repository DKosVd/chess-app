import { useState } from 'react';
import { useStudiesList } from '@/features/studies/hooks/use-studies';
import { useStudiesTab } from '@/features/studies/hooks/use-studies-tab';


export function useStudiesListScreen() {
  const { tab, setTab } = useStudiesTab();
  
  
  const [pageState, setPageState] = useState<{ tab: string; page: number }>({ tab, page: 1 });
  const page = pageState.tab === tab ? pageState.page : 1;
  const setPage = (next: number) => setPageState({ tab, page: next });
  const query = useStudiesList(tab, page);
  return {
    tab,
    setTab,
    page: query.data?.page ?? page,
    setPage,
    totalPages: query.data?.pages ?? 1,
    total: query.data?.total ?? 0,
    items: query.data?.items ?? [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: query.refetch,
  };
}
