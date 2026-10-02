

export type MoveQualityId = 'best' | 'excellent' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';


export type MoveQualityTone = 'success' | 'warning' | 'danger';

export interface MoveQualityBand {
  id: MoveQualityId;
  
  maxLossCp: number;
  tone: MoveQualityTone;
}


export const MOVE_QUALITY_BANDS: readonly MoveQualityBand[] = [
  { id: 'best', maxLossCp: 0, tone: 'success' },
  { id: 'excellent', maxLossCp: 1, tone: 'success' },
  { id: 'good', maxLossCp: 35, tone: 'success' },
  { id: 'inaccuracy', maxLossCp: 70, tone: 'warning' },
  { id: 'mistake', maxLossCp: 150, tone: 'danger' },
  { id: 'blunder', maxLossCp: Number.POSITIVE_INFINITY, tone: 'danger' },
];


export const MOVE_QUALITY_GOOD_MAX_CP = 35;


export function moveQualityOf(lossCp: number | null): MoveQualityBand | null {
  if (lossCp === null || !Number.isFinite(lossCp)) return null;
  return moveQualityBand(lossCp);
}


export function moveQualityBand(lossCp: number): MoveQualityBand {
  const loss = Math.max(0, lossCp);
  
  
  const index = MOVE_QUALITY_BANDS.filter((band) => band.maxLossCp < loss).length;
  return MOVE_QUALITY_BANDS[Math.min(index, MOVE_QUALITY_BANDS.length - 1)];
}
