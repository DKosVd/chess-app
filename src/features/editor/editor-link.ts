import { FEN_QUERY_PARAM, readFenParam } from '@/features/analysis/constants';
import { setupFromFen, type PositionSetup } from '@/lib/board-setup';
import { ROUTES } from '@/routes';




export type EditorLink =
  | { kind: 'none' }
  | { kind: 'setup'; setup: PositionSetup }
  | { kind: 'broken' };


export function readSetupParam(search: string): EditorLink {
  const value = readFenParam(search);
  if (!value) return { kind: 'none' };
  const setup = setupFromFen(value);
  return setup ? { kind: 'setup', setup } : { kind: 'broken' };
}


export function editorHref(fen: string): string {
  const query = new URLSearchParams({ [FEN_QUERY_PARAM]: fen });
  return `${ROUTES.editor}?${query.toString()}`;
}
