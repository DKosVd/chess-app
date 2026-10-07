


export const SIDEBAR_NAV_KINDS = ['course'] as const;

export type SidebarNavKind = (typeof SIDEBAR_NAV_KINDS)[number];


export interface SidebarNavEntry {
  path: string;
  
  sidebarNav?: SidebarNavKind;
}


export function sidebarNavOf(
  entries: readonly SidebarNavEntry[],
  matches: (pattern: string) => boolean,
): SidebarNavKind | null {
  return entries.find((entry) => entry.sidebarNav && matches(entry.path))?.sidebarNav ?? null;
}
