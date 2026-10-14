import type { ReactNode } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { BoardLayout } from '@/features/board/components/board-layout';
import { BoardActionsRow } from '@/features/board/components/board-actions';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { EditorPanel } from '@/features/editor/components/editor-panel';
import { KEYBOARD_HINT_ID } from '@/features/editor/constants';
import { DragGhost } from '@/features/editor/components/drag-ghost';
import { PiecePalette } from '@/features/editor/components/piece-palette';
import { useEditorScreen } from '@/features/editor/hooks/use-editor-screen';
import { STR } from '@/ui/strings';




function EditorHeader() {
  return <PageHeader compact title={STR.editor.title} description={STR.editor.lead} />;
}


function EditorBody({ header }: { header: ReactNode }) {
  const screen = useEditorScreen();
  const { board, setup, flip, topSide, bottomSide } = screen;

  return (
    <BoardLayout
      
      header={header}
      
      turn={null}
      
      flip={flip}
      board={
        
        <div className="mx-auto flex w-full min-w-0 flex-col gap-2 lg:max-w-[calc(100dvh-9.5rem)]">
          <PiecePalette
            side={topSide}
            tool={setup.tool}
            look={board.look}
            onPick={setup.pickTool}
            onPieceDragStart={screen.paletteDrag.startDrag}
          />
          
          <div
            ref={screen.boardRef}
            role="group"
            aria-label={STR.editor.boardKeysAria}
            aria-describedby={KEYBOARD_HINT_ID}
            tabIndex={0}
            onKeyDown={screen.keyboard.onKeyDown}
            
            
            
            className="rounded-lg"
          >
            <InteractiveBoard
              fen={board.fen}
              orientation={board.orientation}
              look={board.look}
              showNotation={board.showNotation}
              squareStyles={board.squareStyles}
              onSquareClick={board.onSquareClick}
              onPieceDrop={board.onPieceDrop}
              onSquareRightClick={board.onSquareRightClick}
              canDragPiece={board.canDragPiece}
              
              allowDrawing={false}
            />
          </div>
          
          <p role="status" className="sr-only">
            {screen.keyboard.status}
          </p>
          
          <PiecePalette
            side={bottomSide}
            tool={setup.tool}
            look={board.look}
            onPick={setup.pickTool}
            onPieceDragStart={screen.paletteDrag.startDrag}
          />
          
          {screen.paletteDrag.drag === null ? null : (
            <DragGhost
              piece={screen.paletteDrag.drag.piece}
              x={screen.paletteDrag.drag.x}
              y={screen.paletteDrag.drag.y}
              look={board.look}
            />
          )}
        </div>
      }
      panel={
        
        <>
          <EditorPanel
            analysis={screen.analysis}
            setup={screen.setup}
            enPassantChoices={screen.enPassantChoices}
            fenField={screen.fenField}
            copiedNotice={screen.copiedNotice}
            error={screen.error}
            onCopyFen={screen.copyFen}
            onCopyLink={screen.copyLink}
            onStart={screen.toStart}
            onClear={screen.toClear}
          />
          <BoardActionsRow />
        </>
      }
    />
  );
}

export function EditorPage() {
  return <EditorBody header={<EditorHeader />} />;
}
