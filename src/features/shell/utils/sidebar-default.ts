import { DEFAULT_CHROME, type ChromeKind } from './chrome';




export const MENU_KINDS = ['keep'] as const;

export type MenuKind = (typeof MENU_KINDS)[number];


export interface MenuEntry {
  path: string;
  
  chrome?: ChromeKind;
  
  menu?: MenuKind;
}


export function menuDefaultOf(
  entries: readonly MenuEntry[],
  matches: (pattern: string) => boolean,
): boolean | null {
  const entry = entries.find((row) => matches(row.path));
  if (!entry || entry.menu === 'keep') return null;
  return (entry.chrome ?? DEFAULT_CHROME) === 'board' ? false : null;
}
