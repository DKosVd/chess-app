import type { MoveListToken } from '@/lib/move-tree';




export type MoveRowStep = Extract<MoveListToken, { kind: 'move' }>;


export interface MoveRowNote {
  
  nodeId: string;
  text: string;
  
  placement: 'before' | 'after';
  
  move: string;
}


export interface MoveRow {
  
  number: string;
  
  depth: number;
  
  white?: MoveRowStep;
  
  black?: MoveRowStep;
  
  open: boolean;
  
  close: boolean;
  
  notes: MoveRowNote[];
}


export function moveRows(tokens: MoveListToken[]): MoveRow[] {
  const rows: MoveRow[] = [];
  
  let pendingNumber: string | null = null;
  
  let openParen = false;
  
  let parenDepth = 0;
  let row: MoveRow | null = null;
  
  let pendingNotes: MoveRowNote[] = [];

  
  const currentRow = (depth: number): MoveRow => {
    if (row) return row;
    row = {
      number: pendingNumber ?? '',
      depth,
      open: openParen,
      close: false,
      notes: pendingNotes,
    };
    pendingNumber = null;
    openParen = false;
    pendingNotes = [];
    rows.push(row);
    return row;
  };

  
  const activeRow = (): MoveRow | null => row;

  for (const token of tokens) {
    if (token.kind === 'comment') {
      const note: MoveRowNote = {
        nodeId: token.nodeId,
        text: token.text,
        placement: token.placement,
        
        move: '',
      };
      
      
      const target = token.placement === 'after' ? activeRow() : null;
      if (target) target.notes.push(note);
      else pendingNotes.push(note);
      continue;
    }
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

  
  
  for (const note of rows.flatMap((row) => row.notes)) note.move = noteMoveLabel(rows, note);

  return rows;
}


function noteMoveLabel(rows: MoveRow[], note: MoveRowNote): string {
  for (const row of rows) {
    if (!row.notes.includes(note)) continue;
    const byNode = [row.white, row.black].find((step) => step?.nodeId === note.nodeId);
    const fallback =
      note.placement === 'after' ? (row.black ?? row.white) : (row.white ?? row.black);
    const step = byNode ?? fallback;
    if (!step) return '';
    const number = row.number.replace(/\.+$/, '');
    
    return `${number}${step === row.black ? '...' : '.'} ${step.san}`;
  }
  return '';
}
