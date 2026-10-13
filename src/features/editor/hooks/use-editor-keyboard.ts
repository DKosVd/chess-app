import { useCallback, useMemo, useState, type CSSProperties, type KeyboardEvent } from 'react';
import type { BoardLook } from '@/features/board-prefs/utils/appearance';
import { fill } from '@/features/game-review/utils/fill';
import {
  fileIndex,
  rankIndex,
  squareAt,
  type PieceCode,
  type PositionSetup,
  type SetupSide,
  type Square,
} from '@/lib/board-setup';
import { STR } from '@/ui/strings';
import {
  HAND_TOOL,
  PIECE_CODES_BY_SIDE,
  type EditorTool,
  type PieceLetter,
} from '@/features/editor/constants';




const STEPS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};


const PIECE_KEYS: Record<string, PieceLetter> = {
  '1': 'r',
  '2': 'n',
  '3': 'b',
  '4': 'q',
  '5': 'k',
  '6': 'p',
};


const PIECE_NAMES: Record<PieceCode, string> = {
  P: `${STR.editor.nomWhiteFem} ${STR.gameReview.pieceNom.p}`,
  N: `${STR.editor.nomWhiteMasc} ${STR.gameReview.pieceNom.n}`,
  B: `${STR.editor.nomWhiteMasc} ${STR.gameReview.pieceNom.b}`,
  R: `${STR.editor.nomWhiteFem} ${STR.gameReview.pieceNom.r}`,
  Q: `${STR.editor.nomWhiteMasc} ${STR.gameReview.pieceNom.q}`,
  K: `${STR.editor.nomWhiteMasc} ${STR.gameReview.pieceNom.k}`,
  p: `${STR.editor.nomBlackFem} ${STR.gameReview.pieceNom.p}`,
  n: `${STR.editor.nomBlackMasc} ${STR.gameReview.pieceNom.n}`,
  b: `${STR.editor.nomBlackMasc} ${STR.gameReview.pieceNom.b}`,
  r: `${STR.editor.nomBlackFem} ${STR.gameReview.pieceNom.r}`,
  q: `${STR.editor.nomBlackMasc} ${STR.gameReview.pieceNom.q}`,
  k: `${STR.editor.nomBlackMasc} ${STR.gameReview.pieceNom.k}`,
};


export interface EditorKeyboard {
  
  cursor: Square;
  
  cursorStyles: Record<string, CSSProperties>;
  
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  
  status: string;
}

export function useEditorKeyboard({
  setup,
  look,
  orientation,
  onTool,
  onPlace,
  onRemove,
}: {
  
  setup: PositionSetup;
  
  look: BoardLook;
  
  orientation: 'white' | 'black';
  
  onTool: (tool: EditorTool) => void;
  
  onPlace: (square: Square) => void;
  
  onRemove: (square: Square) => void;
}): EditorKeyboard {
  
  const [cursor, setCursor] = useState<Square>('e4');
  
  const [side, setSide] = useState<SetupSide>('w');

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      
      if (event.target !== event.currentTarget && (event.key === ' ' || event.key === 'Enter')) {
        return;
      }

      const step = STEPS[event.key];
      if (step) {
        event.preventDefault();
        setCursor((current) => moved(current, step, orientation));
        return;
      }

      const letter = PIECE_KEYS[event.key];
      if (letter) {
        event.preventDefault();
        onTool({ kind: 'piece', piece: PIECE_CODES_BY_SIDE[side][letter] });
        return;
      }

      if (event.key === 'Shift') {
        
        if (event.repeat) return;
        setSide((current) => (current === 'w' ? 'b' : 'w'));
        return;
      }

      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        onPlace(cursor);
        return;
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        onRemove(cursor);
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        onTool(HAND_TOOL);
      }
    },
    [cursor, onPlace, onRemove, onTool, orientation, side],
  );

  const cursorStyles = useMemo(
    () => ({ [cursor]: { boxShadow: `inset 0 0 0 3px ${look.active}` } }),
    [cursor, look.active],
  );

  const status = useMemo(() => {
    const piece = setup.pieces[cursor];
    return fill(STR.editor.cursorStatus, {
      square: cursor,
      what: piece ? PIECE_NAMES[piece] : STR.editor.cursorEmpty,
      side: side === 'w' ? STR.editor.placingWhite : STR.editor.placingBlack,
    });
  }, [cursor, setup.pieces, side]);

  return { cursor, cursorStyles, onKeyDown, status };
}


function moved(
  cursor: Square,
  [file, rank]: readonly [number, number],
  orientation: 'white' | 'black',
): Square {
  const sign = orientation === 'white' ? 1 : -1;
  
  return squareAt(fileIndex(cursor) + file * sign, rankIndex(cursor) + rank * sign) ?? cursor;
}
