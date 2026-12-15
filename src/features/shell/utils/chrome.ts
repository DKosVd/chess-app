


export const CHROME_KINDS = ['default', 'board', 'board-nav', 'doc'] as const;

export type ChromeKind = (typeof CHROME_KINDS)[number];


export const DEFAULT_CHROME: ChromeKind = 'default';


export interface ChromeEntry {
  path: string;
  
  chrome?: ChromeKind;
}


export function chromeOf(
  entries: readonly ChromeEntry[],
  matches: (pattern: string) => boolean,
): ChromeKind {
  return entries.find((entry) => matches(entry.path))?.chrome ?? DEFAULT_CHROME;
}
