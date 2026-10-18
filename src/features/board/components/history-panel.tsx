import { BoardActionsRow } from './board-actions';
import { type GameHistoryNavProps, GameHistoryNav } from './game-history';
import { MoveList, type MoveListProps } from './move-list';
import type { ReactNode } from 'react';


export function HistoryPanel({
  list,
  nav,
  extra,
}: {
  
  list?: MoveListProps;
  
  nav?: GameHistoryNavProps;
  
  extra?: ReactNode;
}) {
  return (
    <>
      {list ? <MoveList {...list} /> : null}
      {nav ? <GameHistoryNav {...nav} /> : null}
      
      <BoardActionsRow listView={Boolean(list)} extra={extra} />
    </>
  );
}
