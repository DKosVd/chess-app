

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


export function bandOf(bands: readonly MoveQualityBand[], lossCp: number): MoveQualityBand {
  const loss = Math.max(0, lossCp);
  
  
  let index = 0;
  while (index < bands.length - 1 && bands[index].maxLossCp < loss) index += 1;
  return bands[index];
}


export function moveQualityBand(lossCp: number): MoveQualityBand {
  return bandOf(MOVE_QUALITY_BANDS, lossCp);
}
