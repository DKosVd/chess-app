import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';


export const PLAN_PATH_STEP = 88;

export const PLAN_PATH_TOP = 28;

export const PLAN_PATH_CATEGORY_GAP = 88;

export const PLAN_PATH_SECTION_GAP = 36;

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

export interface PlanPathPoint {
  x: number;
  y: number;
}

export interface PlanPathPositionedNode extends PlanPathNode, PlanPathPoint {}

export interface PlanPathSection {
  block: DailyPlanBlock;
  
  signY: number;
  nodes: PlanPathPositionedNode[];
}

export interface PlanPathLayout {
  sections: PlanPathSection[];
  
  points: PlanPathPoint[];
  
  nodePointIndices: number[];
  finish: PlanPathPoint;
  height: number;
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


const PLAN_PATH_WAVE_TAU = Math.PI * 2;

const PLAN_PATH_WAVE_DISTORTION = 0.1;


export function planPathOffset(progress: number): number {
  const phase = progress * PLAN_PATH_WAVE_TAU;
  const distortion = 1 - PLAN_PATH_WAVE_DISTORTION * Math.abs(Math.sin(phase * 2));
  return PLAN_PATH_OFFSET * Math.sin(phase) * distortion;
}


export function planPathLayout(
  blocks: readonly DailyPlanBlock[] | null | undefined,
): PlanPathLayout {
  const nodes = planPathNodes(blocks);
  const sections: PlanPathSection[] = [];
  const points: PlanPathPoint[] = [];
  const nodePointIndices: number[] = [];
  let y = PLAN_PATH_TOP;

  for (const [themeIndex, block] of (blocks ?? []).entries()) {
    const sectionNodes = nodes.filter((node) => node.themeIndex === themeIndex);
    const signY = y;
    points.push({ x: 50, y: signY });
    y += PLAN_PATH_CATEGORY_GAP;

    const positioned = sectionNodes.map((node, localIndex) => {
      const point = {
        x: 50,
        y: y + localIndex * PLAN_PATH_STEP,
      };
      points.push(point);
      nodePointIndices.push(points.length - 1);
      return { ...node, ...point };
    });

    if (sectionNodes.length > 0) {
      y += (sectionNodes.length - 1) * PLAN_PATH_STEP;
    }
    y += PLAN_PATH_SECTION_GAP;
    sections.push({ block, signY, nodes: positioned });
  }

  const finish = {
    x: 50,
    
    y: y + PLAN_PATH_STEP,
  };
  points.push(finish);

  const height = finish.y + 64;
  
  
  
  const mirror = (value: number) => height - value;
  const finishY = mirror(finish.y);
  const waveSpan = height - finishY;
  
  
  const offsetAt = (y: number) => planPathOffset(waveSpan > 0 ? (height - y) / waveSpan : 0);
  const mirroredSections = sections.map((section) => ({
    ...section,
    signY: mirror(section.signY),
    nodes: section.nodes.map((node) => {
      const y = mirror(node.y);
      return { ...node, x: 50 + offsetAt(y), y };
    }),
  }));

  return {
    sections: mirroredSections,
    points: points.map((point, index) => {
      const y = mirror(point.y);
      return { ...point, x: nodePointIndices.includes(index) ? 50 + offsetAt(y) : 50, y };
    }),
    nodePointIndices,
    finish: { ...finish, y: finishY },
    height,
  };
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
