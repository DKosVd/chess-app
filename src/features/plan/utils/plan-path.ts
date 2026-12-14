import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';


export const PLAN_PATH_SLOT_X = [11, 37, 63, 89] as const;

export const PLAN_PATH_SLOPE = 10;

export const PLAN_PATH_ROW_STEP = 90;

export const PLAN_PATH_TOP = 16;

export const PLAN_PATH_SIGN_GAP = 46;

export const PLAN_PATH_SECTION_GAP = 26;

export const PLAN_PATH_KNIGHT_HALF = 190;

export const PLAN_PATH_BOTTOM_PADDING = 24;

export const PLAN_PATH_NODE_HALF = 28;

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
  
  flag: PlanPathPoint | null;
  
  knight: PlanPathPoint | null;
}

export interface PlanPathLayout {
  sections: PlanPathSection[];
  
  points: PlanPathPoint[];
  
  nodePointIndices: number[];
  
  finish: PlanPathPoint;
  height: number;
}

export interface PlanPathSegment {
  from: PlanPathPoint;
  to: PlanPathPoint;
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


export function planPathSlot(index: number, reversed = false): PlanPathPoint {
  const row = Math.floor(index / PLAN_PATH_SLOT_X.length);
  const column = index % PLAN_PATH_SLOT_X.length;
  const slot = reversed ? PLAN_PATH_SLOT_X.length - 1 - column : column;
  return {
    x: PLAN_PATH_SLOT_X[slot]!,
    y: row * PLAN_PATH_ROW_STEP + column * PLAN_PATH_SLOPE,
  };
}


export function planPathLayout(
  blocks: readonly DailyPlanBlock[] | null | undefined,
): PlanPathLayout {
  const nodes = planPathNodes(blocks);
  const sections: PlanPathSection[] = [];
  const points: PlanPathPoint[] = [];
  const nodePointIndices: number[] = [];
  let cursor = PLAN_PATH_TOP;
  let finish: PlanPathPoint = { x: 50, y: PLAN_PATH_TOP };

  for (const [themeIndex, block] of (blocks ?? []).entries()) {
    
    
    const reversed = themeIndex % 2 === 1;
    const sectionNodes = nodes.filter((node) => node.themeIndex === themeIndex);
    const signY = cursor;
    points.push({ x: 50, y: signY });
    const firstRowY = signY + PLAN_PATH_SIGN_GAP;

    const positioned = sectionNodes.map((node, index) => {
      const slot = planPathSlot(index, reversed);
      const point = { x: slot.x, y: firstRowY + slot.y };
      points.push(point);
      nodePointIndices.push(points.length - 1);
      return { ...node, ...point };
    });

    
    
    const flag = positioned.length > 0 ? planPathSlot(positioned.length, reversed) : null;
    const flagPoint = flag ? { x: flag.x, y: firstRowY + flag.y } : null;
    if (flagPoint) {
      points.push(flagPoint);
      finish = flagPoint;
    }

    
    
    const knightPoint = flagPoint
      ? (() => {
          const slot = planPathSlot(positioned.length + 1, reversed);
          return { x: slot.x, y: firstRowY + slot.y };
        })()
      : null;
    const lastSlot = planPathSlot(Math.max(0, positioned.length + 1), reversed);
    cursor =
      firstRowY +
      lastSlot.y +
      Math.max(PLAN_PATH_NODE_HALF, PLAN_PATH_KNIGHT_HALF) +
      PLAN_PATH_SECTION_GAP;
    sections.push({ block, signY, nodes: positioned, flag: flagPoint, knight: knightPoint });
  }

  
  if (sections.every((section) => section.nodes.length === 0)) {
    finish = { x: 50, y: PLAN_PATH_TOP };
    cursor = PLAN_PATH_TOP;
  }

  const height = cursor + PLAN_PATH_BOTTOM_PADDING;

  return { sections, points, nodePointIndices, finish, height };
}


export function planProgressSegments(layout: PlanPathLayout, complete: boolean): PlanPathSegment[] {
  const done = layout.sections.flatMap((section) => section.nodes).filter((node) => node.done);
  const trail: PlanPathPoint[] = complete ? [...done, layout.finish] : done;

  return trail.slice(1).map((to, index) => ({ from: trail[index]!, to }));
}
