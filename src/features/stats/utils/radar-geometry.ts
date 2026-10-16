
import {
  PROGRESS_CATEGORIES,
  type CategoryRatingHistory,
  type DailyRatingChange,
} from '@/api/progress';
import type { PuzzleTagRating } from '@/api/profile';


export const RADAR_MAX_AXES = 8;

export const RADAR_MIN_AXES = 3;

export const RADAR_SIZE = 240;

export const RADAR_INSET = 14;

export const RADAR_MIN_SPAN = 80;


export const RADAR_COLORS = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
  'var(--series-6)',
  'var(--series-7)',
  'var(--series-8)',
] as const;


export function radarColorAt(index: number): string {
  return RADAR_COLORS[index % RADAR_COLORS.length]!;
}


export interface RadarInput {
  label: string;
  value: number;
  
  color: string;
}


export interface RadarAxis extends RadarInput {
  tag: string;
  kind: string | null;
}


export interface RadarVertex {
  x: number;
  y: number;
  axis: RadarInput;
}


export interface RadarSpoke {
  x: number;
  y: number;
  color: string;
}

export interface RadarGeometry {
  vertices: RadarVertex[];
  
  polygon: string;
  
  rings: string[];
  
  spokes: RadarSpoke[];
  
  lo: number;
  hi: number;
}


function round(value: number): number {
  return Math.round(value * 100) / 100;
}


function pointAt(index: number, count: number, radius: number, center: number) {
  const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
  return {
    x: round(center + radius * Math.cos(angle)),
    y: round(center + radius * Math.sin(angle)),
  };
}

function ringPoints(count: number, radius: number, center: number): string {
  return Array.from({ length: count }, (_, index) => {
    const point = pointAt(index, count, radius, center);
    return `${point.x},${point.y}`;
  }).join(' ');
}


export function radarGeometry(
  axes: readonly RadarInput[],
  size = RADAR_SIZE,
): RadarGeometry | null {
  if (axes.length < RADAR_MIN_AXES) return null;

  const center = size / 2;
  const radius = center - RADAR_INSET;
  const values = axes.map((axis) => axis.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = Math.max((max - min) * 0.15, RADAR_MIN_SPAN / 2);
  const lo = min - pad;
  const hi = max + pad;

  const vertices = axes.map((axis, index) => {
    const value = ((axis.value - lo) / (hi - lo)) * radius;
    return { ...pointAt(index, axes.length, value, center), axis };
  });

  return {
    vertices,
    polygon: vertices.map((vertex) => `${vertex.x},${vertex.y}`).join(' '),
    rings: [
      ringPoints(axes.length, radius, center),
      ringPoints(axes.length, radius * 0.62, center),
    ],
    spokes: axes.map((axis, index) => ({
      ...pointAt(index, axes.length, radius, center),
      color: axis.color,
    })),
    lo,
    hi,
  };
}


export function radarAxesOf(
  tags: readonly PuzzleTagRating[] | undefined,
  nameOf: (kind: string | null, tag: string) => string,
  limit = RADAR_MAX_AXES,
): RadarAxis[] {
  return (tags ?? [])
    .filter((tag) => tag.games > 0)
    .sort((a, b) => b.games - a.games)
    .slice(0, limit)
    .map((tag, index) => ({
      tag: tag.tag,
      kind: tag.kind,
      label: nameOf(tag.kind, tag.tag),
      value: tag.rating,
      color: radarColorAt(index),
    }));
}


export function categoryRadarAxes(
  categories: readonly CategoryRatingHistory[] | undefined,
  nameOf: (category: string) => string,
): RadarInput[] {
  const byCode = new Map((categories ?? []).map((row) => [row.category, row]));

  return PROGRESS_CATEGORIES.flatMap((code, index) => {
    const latest = latestPoint(byCode.get(code)?.history);
    if (!latest) return [];
    return [{ label: nameOf(code), value: latest.ratingAfter, color: radarColorAt(index) }];
  });
}


function latestPoint(
  history: readonly DailyRatingChange[] | undefined,
): DailyRatingChange | undefined {
  return (history ?? [])
    .filter((point) => typeof point.ratingAfter === 'number')
    .reduce<DailyRatingChange | undefined>(
      (latest, point) => (!latest || point.date > latest.date ? point : latest),
      undefined,
    );
}
