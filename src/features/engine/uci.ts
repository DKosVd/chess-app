


export const UCI_MAX_DEPTH = 24;


export const UCI_MAX_MULTIPV = 5;


export const UCI_MIN_MOVETIME_MS = 100;


export const UCI_MIN_NODES = 1;
export const UCI_MAX_NODES = 1_000_000;


export const UCI_LIMIT_GRACE_MS = 5000;


export const UCI_DEPTH_TIMEOUT_MS = 8000;


export type EngineScore = { kind: 'cp'; value: number } | { kind: 'mate'; value: number };


export interface EngineLine {
  
  multipv: number;
  score: EngineScore | null;
  
  pv: string[];
}


export interface EngineEval {
  
  score: EngineScore | null;
  
  depth: number;
  
  pv: string[];
  
  lines: EngineLine[];
  
  complete: boolean;
}


export type EngineLimit =
  | { depth: number }
  | { movetime: number }
  | { nodes: number }
  | { depth: number; movetime: number };


export interface UciInfo {
  depth: number;
  
  multipv: number;
  score: EngineScore | null;
  pv: string[];
}


export function parseInfoLine(line: string): UciInfo | null {
  const depthMatch = line.match(/ depth (\d+)/);
  if (!depthMatch) return null;

  const multipvMatch = line.match(/ multipv (\d+)/);
  const mateMatch = line.match(/ score mate (-?\d+)/);
  const cpMatch = line.match(/ score cp (-?\d+)/);
  const pvMatch = line.match(/ pv (.+)$/);

  let score: EngineScore | null = null;
  if (mateMatch) score = { kind: 'mate', value: Number(mateMatch[1]) };
  else if (cpMatch) score = { kind: 'cp', value: Number(cpMatch[1]) };

  return {
    depth: Number(depthMatch[1]),
    multipv: multipvMatch ? Number(multipvMatch[1]) : 1,
    score,
    pv: pvMatch ? pvMatch[1].trim().split(/\s+/) : [],
  };
}


export interface UciLines {
  depth: number;
  lines: Map<number, EngineLine & { depth: number }>;
}

export function createUciLines(): UciLines {
  return { depth: 0, lines: new Map() };
}


export function applyUciInfo(state: UciLines, info: UciInfo): void {
  if (info.depth > state.depth) state.depth = info.depth;
  const previous = state.lines.get(info.multipv);
  if (previous && previous.depth > info.depth) return;
  state.lines.set(info.multipv, {
    multipv: info.multipv,
    score: info.score,
    pv: info.pv,
    depth: info.depth,
  });
}


export function uciLinesToEval(state: UciLines, complete: boolean): EngineEval {
  const lines = [...state.lines.values()]
    .sort((a, b) => a.multipv - b.multipv)
    .map(({ multipv, score, pv }) => ({ multipv, score, pv }));
  const primary = lines[0];
  return {
    score: primary?.score ?? null,
    depth: state.depth,
    pv: primary?.pv ?? [],
    lines,
    complete,
  };
}


function oneLine(value: string | number): string {
  return String(value)
    .replace(/[\r\n]+/g, ' ')
    .trim();
}


export function setOptionCommand(name: string, value: string | number): string {
  return `setoption name ${oneLine(name)} value ${oneLine(value)}`;
}


export function positionCommand(fen: string): string {
  return `position fen ${oneLine(fen)}`;
}


export function goCommand(limit: EngineLimit): string {
  const parts: string[] = [];
  if ('depth' in limit) parts.push(`depth ${limit.depth}`);
  if ('movetime' in limit) parts.push(`movetime ${limit.movetime}`);
  if ('nodes' in limit) parts.push(`nodes ${limit.nodes}`);
  return `go ${parts.join(' ')}`;
}


function clampDepth(depth: number): number {
  return Math.min(Math.max(1, Math.round(depth)), UCI_MAX_DEPTH);
}


function clampMovetime(movetime: number): number {
  return Math.max(UCI_MIN_MOVETIME_MS, Math.round(movetime));
}


function clampNodes(nodes: number): number {
  return Math.min(Math.max(UCI_MIN_NODES, Math.round(nodes)), UCI_MAX_NODES);
}


export function clampLimit(limit: EngineLimit): EngineLimit {
  if ('nodes' in limit) return { nodes: clampNodes(limit.nodes) };
  if ('depth' in limit && 'movetime' in limit) {
    return { depth: clampDepth(limit.depth), movetime: clampMovetime(limit.movetime) };
  }
  if ('depth' in limit) return { depth: clampDepth(limit.depth) };
  return { movetime: clampMovetime(limit.movetime) };
}


export function limitKey(limit: EngineLimit): string {
  const parts: string[] = [];
  if ('depth' in limit) parts.push(`d${limit.depth}`);
  if ('movetime' in limit) parts.push(`t${limit.movetime}`);
  if ('nodes' in limit) parts.push(`n${limit.nodes}`);
  return parts.join('+');
}


export function clampMultiPv(multiPv: number): number {
  return Math.min(Math.max(1, Math.round(multiPv)), UCI_MAX_MULTIPV);
}


export function safetyTimeoutMs(limit: EngineLimit, overrideMs?: number): number {
  
  
  
  if (overrideMs !== undefined) return Math.max(overrideMs, UCI_MIN_MOVETIME_MS);
  return 'movetime' in limit ? limit.movetime + UCI_LIMIT_GRACE_MS : UCI_DEPTH_TIMEOUT_MS;
}
