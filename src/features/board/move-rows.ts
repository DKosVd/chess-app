import type { MoveListToken } from '@/lib/move-tree';




export type MoveRowStep = Extract<MoveListToken, { kind: 'move' }>;


export interface MoveRow {
  
  number: string;
  
  depth: number;
  
  white?: MoveRowStep;
  
  black?: MoveRowStep;
  
  open: boolean;
  
  close: boolean;
}


export function moveRows(tokens: MoveListToken[]): MoveRow[] {
  const rows: MoveRow[] = [];
  
  let pendingNumber: string | null = null;
  
  let openParen = false;
  
  let parenDepth = 0;
  let row: MoveRow | null = null;

  
  const currentRow = (depth: number): MoveRow => {
    if (row) return row;
    row = {
      number: pendingNumber ?? '',
      depth,
      open: openParen,
      close: false,
    };
    pendingNumber = null;
    openParen = false;
    rows.push(row);
    return row;
  };

  
  const activeRow = (): MoveRow | null => row;

  for (const token of tokens) {
    if (token.kind === 'open') {
      parenDepth += 1;
      openParen = true;
      
      
      row = null;
      continue;
    }
    if (token.kind === 'close') {
      parenDepth = Math.max(0, parenDepth - 1);
      const closing = activeRow();
      if (closing) closing.close = true;
      row = null;
      continue;
    }
    if (token.kind === 'number') {
      
      
      if (activeRow()) row = null;
      pendingNumber = token.text;
      continue;
    }

    const target = currentRow(token.depth || parenDepth);
    if (!target.number.endsWith('...') && !target.white) target.white = token;
    else if (!target.black) target.black = token;
    else {
      
      
      row = null;
      pendingNumber = '';
      const next = currentRow(token.depth || parenDepth);
      if (!next.white) next.white = token;
      else next.black = token;
    }
  }

  return rows;
}
