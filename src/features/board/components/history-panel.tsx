import { BoardActionsRow } from './board-actions';
import { CompactHistoryRow } from './compact-history';
import { type GameHistoryNavProps, GameHistoryNav } from './game-history';
import { MoveList, type MoveListProps } from './move-list';
import { useIsMobilePanel } from '@/features/board/hooks/use-is-mobile-panel';
import type { ReactNode } from 'react';


export function HistoryPanel({
  list,
  nav,
  extra,
  bottom,
}: {
  
  list?: MoveListProps;
  
  nav?: GameHistoryNavProps;
  
  extra?: ReactNode;
  
  bottom?: ReactNode;
}) {
  
  const mobile = useIsMobilePanel();

  return (
    <>
      {list && mobile ? (
        <CompactHistoryRow
          tokens={list.tokens}
          currentId={list.currentId}
          onJump={list.onJump}
          onPrev={nav?.onPrev}
          onNext={nav?.onNext}
          canPrev={nav?.canPrev}
          canNext={nav?.canNext}
          title={list.title}
        />
      ) : null}
      
      {list && mobile && list.header ? <div className="min-w-0">{list.header}</div> : null}
      
      {list && mobile && bottom ? (
        <div className="flex max-h-[45dvh] min-h-0 flex-col overflow-y-auto rounded-lg border border-border bg-surface-2">
          {bottom}
        </div>
      ) : null}
      {!mobile && list ? (
        <MoveList
          {...list}
          
          
          
          nav={nav ? <GameHistoryNav {...nav} embedded /> : undefined}
          footer={bottom}
        />
      ) : null}
      
      {!list && nav ? <GameHistoryNav {...nav} /> : null}
      
      <BoardActionsRow listView={Boolean(list)} extra={extra} />
    </>
  );
}
