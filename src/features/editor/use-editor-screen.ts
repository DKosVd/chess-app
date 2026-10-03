import { useMemo } from 'react';
import { orientationForSide } from '@/features/board/chess-utils';
import { useBoardFlip, type BoardFlipState } from '@/features/board/use-board-flip';
import { useBoardLook } from '@/features/board-prefs/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { START_SETUP, type SetupSide } from '@/lib/board-setup';
import type { BoardLook } from '@/features/board-prefs/appearance';
import { useBoardSetup, type BoardSetup } from './use-board-setup';


const ANY_PIECE = () => true;


export interface EditorBoardView {
  fen: string;
  orientation: 'white' | 'black';
  
  look: BoardLook;
  showNotation: boolean;
  
  onSquareClick: (square: string) => void;
  
  onPieceDrop: (from: string, to: string) => boolean;
  
  onSquareRightClick: (square: string) => void;
  
  canDragPiece: (pieceType: string, square: string) => boolean;
}


export interface EditorScreen {
  board: EditorBoardView;
  setup: BoardSetup;
  
  flip: BoardFlipState;
  
  topSide: SetupSide;
  
  bottomSide: SetupSide;
}


export function useEditorScreen(): EditorScreen {
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  const flip = useBoardFlip();
  
  
  const setup = useBoardSetup(START_SETUP);

  
  const orientation = orientationForSide('w', flip.flipped);
  const bottomSide: SetupSide = orientation === 'white' ? 'w' : 'b';
  const topSide: SetupSide = orientation === 'white' ? 'b' : 'w';

  const { fen, clickSquare, movePiece, removePiece } = setup;
  const onPieceDrop = useMemo(
    () => (from: string, to: string) => {
      movePiece(from, to);
      
      
      return true;
    },
    [movePiece],
  );

  const board = useMemo<EditorBoardView>(
    () => ({
      fen,
      orientation,
      look,
      showNotation: prefs.showNotation,
      onSquareClick: clickSquare,
      onPieceDrop,
      onSquareRightClick: removePiece,
      canDragPiece: ANY_PIECE,
    }),
    [fen, orientation, look, prefs.showNotation, clickSquare, onPieceDrop, removePiece],
  );

  return { board, setup, flip, topSide, bottomSide };
}
