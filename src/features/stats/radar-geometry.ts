
import type { PuzzleTagRating } from '@/api/profile';


export const RADAR_MAX_AXES = 8;

export const RADAR_MIN_AXES = 3;

export const RADAR_SIZE = 240;

export const RADAR_LABEL_PAD = 46;

export const RADAR_MIN_SPAN = 80;


export interface RadarInput {
  label: string;
  value: number;
}


export interface RadarAxis extends RadarInput {
  tag: string;
  kind: string | null;
}


export interface RadarVertex {
  x: number;
  y: number;
  
  labelX: number;
  labelY: number;
  
  anchor: 'start' | 'middle' | 'end';
  
  dy: number;
  axis: RadarInput;
}

export interface RadarGeometry {
  vertices: RadarVertex[];
  
  polygon: string;
  
  rings: string[];
  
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
  const radius = center - RADAR_LABEL_PAD;
  const values = axes.map((axis) => axis.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = Math.max((max - min) * 0.15, RADAR_MIN_SPAN / 2);
  const lo = min - pad;
  const hi = max + pad;

  const vertices = axes.map((axis, index) => {
    const value = ((axis.value - lo) / (hi - lo)) * radius;
    const point = pointAt(index, axes.length, value, center);
    const label = pointAt(index, axes.length, radius + RADAR_LABEL_PAD * 0.45, center);
    
    
    const anchor: RadarVertex['anchor'] =
      label.x < center - 4 ? 'end' : label.x > center + 4 ? 'start' : 'middle';
    return {
      ...point,
      labelX: label.x,
      labelY: label.y,
      anchor,
      dy: label.y < center - 4 ? 3 : label.y > center + 4 ? -2 : 4,
      axis,
    };
  });

  return {
    vertices,
    polygon: vertices.map((vertex) => `${vertex.x},${vertex.y}`).join(' '),
    rings: [
      ringPoints(axes.length, radius, center),
      ringPoints(axes.length, radius * 0.62, center),
    ],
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
    .map((tag) => ({
      tag: tag.tag,
      kind: tag.kind,
      label: nameOf(tag.kind, tag.tag),
      value: tag.rating,
    }));
}
