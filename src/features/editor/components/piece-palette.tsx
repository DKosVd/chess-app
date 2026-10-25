import { Hand, Trash } from '@phosphor-icons/react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { defaultPieces } from 'react-chessboard';
import type { BoardLook } from '@/features/board-prefs/utils/appearance';
import type { PieceCode, SetupSide } from '@/lib/board-setup';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  HAND_TOOL,
  PALETTE_LETTERS,
  PIECE_CODES_BY_SIDE,
  TRASH_TOOL,
  paletteAria,
  palettePieceAria,
  pieceRendererKey,
  sameTool,
  type EditorTool,
} from '@/features/editor/constants';


export function PiecePalette({
  topSide,
  bottomSide,
  tool,
  look,
  onPick,
  onPieceDragStart,
}: {
  
  topSide: SetupSide;
  
  bottomSide: SetupSide;
  
  tool: EditorTool;
  
  look: BoardLook;
  
  onPick: (tool: EditorTool) => void;
  
  onPieceDragStart?: (piece: PieceCode) => (event: ReactPointerEvent<HTMLElement>) => void;
}) {
  return (
    <div
      role="group"
      aria-label={STR.editor.paletteAria}
      
      
      className="flex flex-wrap items-center gap-1 rounded-md border border-border-strong bg-surface-2 p-1 lg:flex-col"
    >
      <ToolButton
        label={STR.editor.hand}
        
        text={STR.editor.handShort}
        active={sameTool(tool, HAND_TOOL)}
        onPick={() => onPick(HAND_TOOL)}
      >
        <Hand className="size-5" aria-hidden="true" />
      </ToolButton>

      <PaletteGroup
        side={topSide}
        tool={tool}
        look={look}
        onPick={onPick}
        onPieceDragStart={onPieceDragStart}
      />
      <PaletteGroup
        side={bottomSide}
        tool={tool}
        look={look}
        onPick={onPick}
        onPieceDragStart={onPieceDragStart}
      />

      <ToolButton
        label={STR.editor.trash}
        text={STR.editor.trashShort}
        active={sameTool(tool, TRASH_TOOL)}
        onPick={() => onPick(TRASH_TOOL)}
      >
        <Trash className="size-5" aria-hidden="true" />
      </ToolButton>
    </div>
  );
}


function PaletteGroup({
  side,
  tool,
  look,
  onPick,
  onPieceDragStart,
}: {
  side: SetupSide;
  tool: EditorTool;
  look: BoardLook;
  onPick: (tool: EditorTool) => void;
  onPieceDragStart?: (piece: PieceCode) => (event: ReactPointerEvent<HTMLElement>) => void;
}) {
  
  const renderers = look.pieces ?? defaultPieces;

  return (
    <div
      role="group"
      aria-label={paletteAria(side)}
      className="flex flex-wrap items-center gap-1 lg:flex-col lg:items-start"
    >
      {PALETTE_LETTERS.map((letter) => {
        const piece = PIECE_CODES_BY_SIDE[side][letter];
        const active = sameTool(tool, { kind: 'piece', piece });
        return (
          <ToolButton
            key={letter}
            label={palettePieceAria(letter, side)}
            active={active}
            onPick={() => onPick({ kind: 'piece', piece })}
            
            onPointerDown={onPieceDragStart?.(piece)}
          >
            
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center overflow-hidden rounded-[4px]"
              style={{ backgroundColor: look.light }}
            >
              <span className="size-7">{renderers[pieceRendererKey(letter, side)]?.({})}</span>
            </span>
          </ToolButton>
        );
      })}
    </div>
  );
}


function ToolButton({
  label,
  text,
  active,
  onPick,
  onPointerDown,
  children,
}: {
  label: string;
  
  text?: string;
  active: boolean;
  onPick: () => void;
  
  onPointerDown?: (event: ReactPointerEvent<HTMLElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      
      
      
      aria-label={label}
      onClick={onPick}
      onPointerDown={onPointerDown}
      className={cn(
        'flex items-center rounded-md border transition-colors',
        text
          ? 
            
            
            'h-9 gap-1.5 px-2 lg:h-auto lg:flex-col lg:gap-0.5 lg:px-1.5 lg:py-1'
          : 'size-9 justify-center',
        active
          ? 'border-accent bg-accent-soft'
          : 'border-transparent bg-surface hover:bg-surface-3',
      )}
    >
      {children}
      
      {text ? <span className="text-xs">{text}</span> : null}
    </button>
  );
}
