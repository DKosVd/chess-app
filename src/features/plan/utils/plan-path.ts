import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';


export const PLAN_PATH_STEP = 88;

export const PLAN_PATH_TOP = 76;

export const PLAN_PATH_OFFSET = 18;

export interface PlanPathNode {
  block: DailyPlanBlock;
  position: Position;
  
  number: number;
  themeIndex: number;
  
  localIndex: number;
  done: boolean;
  
  current: boolean;
}


export function planPathNodes(
  blocks: readonly DailyPlanBlock[] | null | undefined,
): PlanPathNode[] {
  const nodes: PlanPathNode[] = [];
  let currentSeen = false;

  for (const [themeIndex, block] of (blocks ?? []).entries()) {
    const closed = new Set(block.completedPositionIds ?? []);
    const positions = block.positions ?? [];

    for (const [localIndex, position] of positions.entries()) {
      const done = closed.has(position.id);
      const current = !done && !currentSeen;
      if (current) currentSeen = true;
      nodes.push({
        block,
        position,
        number: nodes.length + 1,
        themeIndex,
        localIndex,
        done,
        current,
      });
    }
  }

  return nodes;
}


export function planPathOffset(index: number): number {
  const step = [0, 1, 0, -1][index % 4] ?? 0;
  return step * PLAN_PATH_OFFSET;
}

export interface PlanPathPoint {
  x: number;
  y: number;
}


export function planPathPoints(count: number): PlanPathPoint[] {
  return Array.from({ length: count }, (_, index) => ({
    x: 50 + planPathOffset(index),
    y: PLAN_PATH_TOP + index * PLAN_PATH_STEP,
  }));
}


export function planTrailPath(points: readonly PlanPathPoint[]): string {
  if (points.length < 2) return '';
  const [first, ...rest] = points;
  if (!first) return '';

  let d = `M ${first.x} ${first.y}`;
  let previous = first;
  for (const point of rest) {
    const middle = (previous.y + point.y) / 2;
    d += ` C ${previous.x} ${middle}, ${point.x} ${middle}, ${point.x} ${point.y}`;
    previous = point;
  }
  return d;
}
