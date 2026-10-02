import { MOVE_LABEL_ORDER, type MoveLabel } from './classification';




export interface LabelCount {
  white: number;
  black: number;
}


export type LabelCounts = Record<MoveLabel, LabelCount>;


export function emptyLabelCounts(): LabelCounts {
  const counts = {} as LabelCounts;
  for (const label of MOVE_LABEL_ORDER) counts[label] = { white: 0, black: 0 };
  return counts;
}


export function countLabels(moves: readonly { label: MoveLabel | null }[]): LabelCounts {
  const counts = emptyLabelCounts();
  moves.forEach((move, index) => {
    if (!move.label) return;
    const side = index % 2 === 0 ? 'white' : 'black';
    counts[move.label][side] += 1;
  });
  return counts;
}
