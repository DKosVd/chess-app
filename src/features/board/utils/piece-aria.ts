import { fill } from '@/lib/fill';
import { STR } from '@/ui/strings';


const PIECE_CODE_RE = /^([wb])([pnbrqk])$/i;

const SQUARE_RE = /^[a-h][1-8]$/;


export function pieceAriaLabel(code: string | null, square: string | null): string | null {
  const piece = PIECE_CODE_RE.exec(code ?? '');
  const names = STR.board.pieceNames as Record<string, string>;
  const owners = STR.board.pieceOwners as Record<string, string>;
  if (!piece || !square || !SQUARE_RE.test(square)) return null;
  
  
  const owner = owners[piece[1].toLowerCase()];
  const name = names[piece[2].toLowerCase()];
  if (!owner || !name) return null;
  return fill(STR.board.pieceAria, { piece: name, owner, square });
}
