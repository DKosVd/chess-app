import { ROUTES } from '@/routes';


export const STUDY_TABS = ['owned', 'shared'] as const;

export type StudyTabId = (typeof STUDY_TABS)[number];


export const STUDY_PAGE_SIZE = 12;

export const STUDY_TITLE_MIN = 2;
export const STUDY_TITLE_MAX = 100;
export const STUDY_DESCRIPTION_MAX = 2000;

export const STUDY_PGN_MAX_BYTES = 1024 * 1024;
export const STUDY_INVITE_HOURS = 24;


export const STUDY_EMOJIS = [
  '♟️',
  '♞',
  '♜',
  '♝',
  '♛',
  '♚',
  '⚔️',
  '🏆',
  '🎯',
  '📚',
  '🧠',
  '🔥',
  '⭐',
  '💡',
  '🧩',
  '🛡️',
  '⚡',
  '🚀',
  '🎓',
  '📖',
  '✍️',
  '🔍',
  '🗺️',
  '🧭',
  '⏱️',
  '🎬',
  '🏅',
  '🥇',
  '♾️',
  '🧮',
  '🎲',
  '🌟',
  '💎',
  '🦉',
  '🐴',
  '👑',
  '🎨',
  '🧘',
  '🏁',
  '🎵',
] as const;

export const STUDY_DEFAULT_EMOJI = STUDY_EMOJIS[0];


export const STUDY_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export type StudyTab = { id: StudyTabId; label: string };

export function isStudyEmoji(value: string): boolean {
  return (STUDY_EMOJIS as readonly string[]).includes(value);
}

export function studyTabFromSearch(search: string): StudyTabId {
  return new URLSearchParams(search).get('scope') === 'shared' ? 'shared' : 'owned';
}

export function studyTabHref(tab: StudyTabId): string {
  return tab === 'shared' ? `${ROUTES.studies}?scope=shared` : ROUTES.studies;
}

export function studyHref(id: string): string {
  return `${ROUTES.studies}/${encodeURIComponent(id)}`;
}

export function studyEditHref(id: string): string {
  return `${studyHref(id)}/edit`;
}

export function studyJoinHref(token: string): string {
  return `/s/${encodeURIComponent(token)}`;
}
