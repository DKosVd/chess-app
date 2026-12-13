import { useMemo, useState } from 'react';
import type { NavItem } from '@/features/access/constants';
import { filterNavItems } from '@/features/shell/utils/sidebar-search';


export interface SidebarSearch {
  query: string;
  setQuery: (query: string) => void;
  clear: () => void;
  
  searching: boolean;
  items: NavItem[];
}

export function useSidebarSearch(items: readonly NavItem[]): SidebarSearch {
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const filtered = useMemo(() => filterNavItems(items, query), [items, query]);

  return {
    query,
    setQuery,
    clear: () => setQuery(''),
    searching,
    items: filtered,
  };
}
