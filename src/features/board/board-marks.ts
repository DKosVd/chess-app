import type { CSSProperties } from 'react';
import { ARROW_COLORS, HIGHLIGHT } from './constants';




export type BoardMarkRole = keyof typeof ARROW_COLORS;


export type BoardMarks = Readonly<Record<string, BoardMarkRole>>;


export interface MarkModifiers {
  shiftKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
}


export function markRoleOf(modifiers: MarkModifiers): BoardMarkRole {
  if (modifiers.metaKey) return 'ink';
  if (modifiers.altKey) return 'info';
  if (modifiers.ctrlKey) return 'danger';
  if (modifiers.shiftKey) return 'success';
  return 'primary';
}


export function withMark(marks: BoardMarks, square: string, role: BoardMarkRole): BoardMarks {
  if (marks[square] === role) {
    const next = { ...marks };
    delete next[square];
    return next;
  }
  return { ...marks, [square]: role };
}


export function markSquareStyles(marks: BoardMarks): Record<string, CSSProperties> {
  const styles: Record<string, CSSProperties> = {};
  for (const [square, role] of Object.entries(marks)) {
    styles[square] = {
      borderRadius: '50%',
      boxShadow: `inset 0 0 0 4px ${ARROW_COLORS[role]}`,
    };
  }
  return styles;
}


export function mergeSquareStyles(
  ...layers: readonly (Record<string, CSSProperties> | undefined)[]
): Record<string, CSSProperties> {
  const merged: Record<string, CSSProperties> = {};
  for (const layer of layers) {
    if (!layer) continue;
    for (const [square, style] of Object.entries(layer)) {
      const previous = merged[square];
      if (!previous) {
        merged[square] = { ...style };
        continue;
      }
      const shadows = [previous.boxShadow, style.boxShadow].filter(
        (value): value is string => typeof value === 'string' && value.length > 0,
      );
      merged[square] = {
        ...previous,
        ...style,
        ...(shadows.length > 0 ? { boxShadow: shadows.join(', ') } : null),
      };
    }
  }
  return merged;
}


export function checkSquareStyle(): CSSProperties {
  return { boxShadow: `inset 0 0 0 4px ${HIGHLIGHT.check}` };
}
