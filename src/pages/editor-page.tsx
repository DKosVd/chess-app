import type { ReactNode } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { BoardLayout } from '@/features/board/board-layout';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { EditorPanel } from '@/features/editor/editor-panel';
import { PiecePalette } from '@/features/editor/piece-palette';
import { useEditorScreen } from '@/features/editor/use-editor-screen';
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
          />
          <InteractiveBoard
            fen={board.fen}
            orientation={board.orientation}
            look={board.look}
            showNotation={board.showNotation}
            onSquareClick={board.onSquareClick}
            onPieceDrop={board.onPieceDrop}
            onSquareRightClick={board.onSquareRightClick}
            canDragPiece={board.canDragPiece}
            
            allowDrawing={false}
          />
          <PiecePalette
            side={bottomSide}
            tool={setup.tool}
            look={board.look}
            onPick={setup.pickTool}
          />
        </div>
      }
      panel={
        
        <EditorPanel
          fen={screen.fen}
          analysis={screen.analysis}
          setup={screen.setup}
          copiedNotice={screen.copiedNotice}
          error={screen.error}
          onCopyFen={screen.copyFen}
          onCopyLink={screen.copyLink}
          onStart={screen.toStart}
          onClear={screen.toClear}
        />
      }
    />
  );
}

export function EditorPage() {
  return <EditorBody header={<EditorHeader />} />;
}
