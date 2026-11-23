import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';


export const PLAN_PATH_STEP = 96;

export const PLAN_PATH_TOP = 20;

export const PLAN_PATH_CATEGORY_GAP = 68;

export const PLAN_PATH_SECTION_GAP = 56;

export const PLAN_PATH_BOTTOM_PADDING = 48;

export const PLAN_PATH_FINISH_GAP = 72;

export const PLAN_PATH_FINISH_TOP_PADDING = 16;

export const PLAN_PATH_OFFSET = 15;

export const PLAN_PATH_FILL_BASE = 56;

const PLAN_PATH_FILL_NODE_GAP = 32;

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


const PLAN_CATEGORY_HUMP_DISTORTION = 0.1;


export function planCategoryOffset(index: number, count: number, direction: 1 | -1): number {
  if (count <= 0) return 0;
  const progress = (index + 0.5) / count;
  const hump = Math.sin(Math.PI * progress);
  const distortion = 1 - PLAN_CATEGORY_HUMP_DISTORTION * Math.abs(Math.sin(Math.PI * 2 * progress));
  return direction * PLAN_PATH_OFFSET * hump * distortion;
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

    const direction = themeIndex % 2 === 0 ? 1 : -1;
    const positioned = sectionNodes.map((node, localIndex) => {
      const point = {
        x: 50 + planCategoryOffset(localIndex, sectionNodes.length, direction),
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

  const lastSection = sections.at(-1);
  const lastLevelY = lastSection?.nodes.at(-1)?.y ?? lastSection?.signY ?? PLAN_PATH_TOP;
  const finish = {
    x: 50,
    
    y: lastLevelY + PLAN_PATH_FINISH_GAP,
  };
  points.push(finish);

  const height = finish.y + PLAN_PATH_BOTTOM_PADDING + PLAN_PATH_FINISH_TOP_PADDING;
  
  
  
  const mirror = (value: number) => height - value;
  const finishY = mirror(finish.y);
  const mirroredSections = sections.map((section) => ({
    ...section,
    signY: mirror(section.signY),
    nodes: section.nodes.map((node) => ({ ...node, y: mirror(node.y) })),
  }));

  return {
    sections: mirroredSections,
    points: points.map((point) => ({ ...point, y: mirror(point.y) })),
    nodePointIndices,
    finish: { ...finish, y: finishY },
    height,
  };
}


export function planFillHeight(layout: PlanPathLayout, complete: boolean): number {
  if (complete) return layout.height;

  const highestDoneY = layout.sections.reduce<number | null>(
    (top, section) =>
      section.nodes.reduce<number | null>(
        (sectionTop, node) =>
          node.done && (sectionTop === null || node.y < sectionTop) ? node.y : sectionTop,
        top,
      ),
    null,
  );

  if (highestDoneY === null) return Math.min(PLAN_PATH_FILL_BASE, layout.height);

  const target = layout.height - highestDoneY + PLAN_PATH_FILL_NODE_GAP;
  return Math.min(layout.height, Math.max(PLAN_PATH_FILL_BASE, target));
}
