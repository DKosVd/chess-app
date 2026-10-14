import { BoardActionsRow } from './board-actions';
import { type GameHistoryNavProps, GameHistoryNav } from './game-history';
import { MoveList, type MoveListProps } from './move-list';


export function HistoryPanel({
  list,
  nav,
}: {
  
  list?: MoveListProps;
  
  nav?: GameHistoryNavProps;
}) {
  return (
    <>
      {list ? <MoveList {...list} /> : null}
      {nav ? <GameHistoryNav {...nav} /> : null}
      
      <BoardActionsRow listView={Boolean(list)} />
    </>
  );
}
