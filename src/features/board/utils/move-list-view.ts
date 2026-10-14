


export type MoveListView = 'table' | 'inline';


export const MOVE_LIST_VIEWS = ['table', 'inline'] as const satisfies readonly MoveListView[];


export function toggledMoveListView(view: MoveListView): MoveListView {
  return view === 'table' ? 'inline' : 'table';
}


export const DEFAULT_MOVE_LIST_VIEW: MoveListView = 'table';
