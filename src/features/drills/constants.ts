import { STORM_DRILL_KINDS, type DrillKind, type DrillMode } from '@/api/drills';
import { ROUTES } from '@/routes';




export const IMPLEMENTED_DRILL_KINDS: DrillKind[] = ['STORM', 'QUIET'];


export const DRILL_KINDS: DrillKind[] = ['STORM', 'QUIET', 'EVAL', 'GUESS'];


export const DEFAULT_DRILL_MODE: DrillMode = 'single';


export const IMPLEMENTED_DRILL_MODES: DrillMode[] = ['single', 'storm'];


export function canStorm(kind: DrillKind): boolean {
  return STORM_DRILL_KINDS.includes(kind);
}


export const DRILL_QUERY_PARAM = 'drill';
export const DRILL_MODE_QUERY_PARAM = 'drillMode';


export function drillHref(kind: DrillKind, mode: DrillMode): string {
  const params = new URLSearchParams({
    [DRILL_QUERY_PARAM]: kind,
    [DRILL_MODE_QUERY_PARAM]: mode,
  });
  return `${ROUTES.trainingRoom}?${params.toString()}`;
}


export function parseDrillParams(search: string): { kind: DrillKind; mode: DrillMode } | null {
  const params = new URLSearchParams(search);
  const kind = params.get(DRILL_QUERY_PARAM);
  if (!kind || !(DRILL_KINDS as readonly string[]).includes(kind)) return null;
  const drillKind = kind as DrillKind;
  const rawMode = params.get(DRILL_MODE_QUERY_PARAM);
  
  const stormReady = canStorm(drillKind) && IMPLEMENTED_DRILL_MODES.includes('storm');
  const mode: DrillMode = rawMode === 'storm' && stormReady ? 'storm' : 'single';
  return { kind: drillKind, mode };
}
