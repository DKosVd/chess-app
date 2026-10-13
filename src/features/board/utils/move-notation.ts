


export type MoveNotation = 'short' | 'long';


export const MOVE_NOTATIONS = ['short', 'long'] as const satisfies readonly MoveNotation[];


export function longAlgebraic(san: string, uci: string | undefined): string {
  if (!uci || uci.length < 4) return san;
  
  
  if (san.startsWith('O-O')) return san;

  
  const suffix = /[+#]+$/.exec(san)?.[0] ?? '';

  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promotion = uci.slice(4, 5).toUpperCase();
  
  const piece = /^[KQRBN]/.test(san) ? san[0] : '';
  const capture = san.includes('x') ? 'x' : '-';
  const promotes = promotion ? `=${promotion}` : '';
  return `${piece}${from}${capture}${to}${promotes}${suffix}`;
}


export function moveNotationText(
  san: string,
  uci: string | undefined,
  notation: MoveNotation,
): string {
  return notation === 'long' ? longAlgebraic(san, uci) : san;
}
