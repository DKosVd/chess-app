
import { ROUTES } from '@/routes';


export const PLAYGROUND_HREF = ROUTES.playground;


export function bossHref(bossId: string): string {
  return ROUTES.playgroundBoss.replace(':bossId', encodeURIComponent(bossId));
}


export const FIGHT_KEY = 'ctp.playgroundFight.v1';


export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


export const BOSS_THINK_MIN_MS = 800;


export const UNDO_LIMIT = 1;


export const BOSS_RESIGN_CP = -600;


export const MEGA_THINK_SECONDS = 15;


export const MEGA_DEPTH = 22;


export const FIGHT_MAX_PLIES = 512;


export const MEGA_ORDER = 8;
