import { useLocation } from 'wouter';
import { BoardLayout } from '@/features/board/components/board-layout';
import { BoardActionsRow } from '@/features/board/components/board-actions';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { EditorPanel } from '@/features/editor/components/editor-panel';
import { KEYBOARD_HINT_ID } from '@/features/editor/constants';
import { DragGhost } from '@/features/editor/components/drag-ghost';
import { PiecePalette } from '@/features/editor/components/piece-palette';
import { useEditorScreen } from '@/features/editor/hooks/use-editor-screen';
import { TaskBack } from '@/features/task-actions/components/task-back';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function EditorBody() {
  const screen = useEditorScreen();
  const { board, setup, flip, topSide, bottomSide } = screen;
  const [, navigate] = useLocation();

  return (
    <BoardLayout
      
      back={<TaskBack exit={{ label: STR.common.backHome, onExit: () => navigate(ROUTES.home) }} />}
      
      header={<h1 className="sr-only">{STR.editor.title}</h1>}
      
      turn={null}
      
      flip={flip}
      
      tool={
        <PiecePalette
          topSide={topSide}
          bottomSide={bottomSide}
          tool={setup.tool}
          look={board.look}
          onPick={setup.pickTool}
          onPieceDragStart={screen.paletteDrag.startDrag}
        />
      }
      board={
        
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
            
            onPieceDropOutside={board.onPieceDropOutside}
            onSquareRightClick={board.onSquareRightClick}
            canDragPiece={board.canDragPiece}
            
            allowDrawing={false}
          />
          
          <p role="status" className="sr-only">
            {screen.keyboard.status}
          </p>
        </div>
      }
      panel={
        
        <>
          
          {screen.paletteDrag.drag === null ? null : (
            <DragGhost
              piece={screen.paletteDrag.drag.piece}
              x={screen.paletteDrag.drag.x}
              y={screen.paletteDrag.drag.y}
              look={board.look}
            />
          )}
          <EditorPanel
            analysis={screen.analysis}
            
            orientation={screen.board.orientation}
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
  return <EditorBody />;
}
