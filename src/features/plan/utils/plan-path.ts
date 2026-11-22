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
const PLAN_PATH_WAVE_CYCLES = 2;

const PLAN_PATH_WAVE_DISTORTION = 0.1;


export function planPathOffset(progress: number): number {
  const phase = progress * PLAN_PATH_WAVE_TAU * PLAN_PATH_WAVE_CYCLES;
  const distortion = 1 - PLAN_PATH_WAVE_DISTORTION * Math.abs(Math.sin(phase * 2));
  return PLAN_PATH_OFFSET * Math.sin(phase) * distortion;
}


const PLAN_WAVE_BREAK_GAP = 18;


function planWaveSegment(height: number, finishY: number, fromY: number, toY: number): string {
  const span = height - finishY;
  if (span <= 0 || fromY <= toY) return '';
  const distance = fromY - toY;
  const steps = Math.max(2, Math.ceil(distance / 4));

  let d = '';
  for (let step = 0; step <= steps; step += 1) {
    const y = fromY - (distance * step) / steps;
    const x = 50 + planPathOffset((height - y) / span);
    d += `${step === 0 ? 'M' : ' L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d.trim();
}


export function planWavePath(
  height: number,
  finishY: number,
  fromY = height,
  toY = finishY,
  breaks: readonly number[] = [],
): string {
  const span = height - finishY;
  if (span <= 0 || fromY <= toY) return '';

  const cuts = [...new Set(breaks)]
    .filter((y) => y > toY && y < fromY)
    .sort((left, right) => right - left);
  const segments: string[] = [];
  let cursor = fromY;

  for (const y of cuts) {
    const bottom = y + PLAN_WAVE_BREAK_GAP;
    const top = y - PLAN_WAVE_BREAK_GAP;
    if (cursor > bottom) {
      const segment = planWaveSegment(height, finishY, cursor, bottom);
      if (segment) segments.push(segment);
    }
    cursor = Math.min(cursor, top);
  }

  const last = planWaveSegment(height, finishY, cursor, toY);
  if (last) segments.push(last);
  return segments.join(' ');
}


export interface PlanWavePeak extends PlanPathPoint {
  side: 'left' | 'right';
}


export function planWavePeaks(height: number, finishY: number): PlanWavePeak[] {
  const span = height - finishY;
  if (span <= 0) return [];
  const count = PLAN_PATH_WAVE_CYCLES * 2;

  return Array.from({ length: count }, (_, index) => {
    const progress = (index + 0.5) / count;
    const offset = planPathOffset(progress);
    return {
      x: 50 + offset,
      y: height - progress * span,
      side: offset >= 0 ? 'right' : 'left',
    };
  });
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
