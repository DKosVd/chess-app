import type { NavItem } from '@/features/access/constants';


export function filterNavItems(items: readonly NavItem[], query: string): NavItem[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...items];

  const matches = (label: string) => label.toLowerCase().includes(needle);

  return items.flatMap((item) => {
    const children = item.children ?? [];
    const itemMatches = matches(item.label);
    const matchedChildren = children.filter((child) => matches(child.label));

    if (!itemMatches && matchedChildren.length === 0) return [];
    if (!children.length) return [item];

    return [{ ...item, children: itemMatches ? children : matchedChildren }];
  });
}
