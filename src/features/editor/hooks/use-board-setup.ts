import { useCallback, useMemo, useState } from 'react';
import {
  fenOfSetup,
  squareOf,
  withCastling,
  withEnPassant,
  withPiece,
  withTurn,
  withoutCastlingOf,
  withoutPiece,
  type CastlingFlag,
  type PieceCode,
  type PositionSetup,
  type SetupSide,
  type Square,
} from '@/lib/board-setup';
import { HAND_TOOL, sameTool, type EditorTool } from '@/features/editor/constants';
import {
  canRedo,
  canUndo,
  currentSetup,
  historyOf,
  pushHistory,
  redoHistory,
  undoHistory,
  type SetupHistory,
} from '@/features/editor/utils/setup-history';


export interface BoardSetup {
  
  setup: PositionSetup;
  
  fen: string;
  
  tool: EditorTool;
  
  pickTool: (tool: EditorTool) => void;
  
  selectTool: (tool: EditorTool) => void;
  
  clickSquare: (value: string) => void;
  
  removePiece: (value: string) => void;
  
  placePiece: (square: Square, piece: PieceCode) => void;
  
  movePiece: (from: string, to: string) => void;
  
  setTurn: (side: SetupSide) => void;
  
  toggleCastling: (flag: CastlingFlag) => void;
  
  setEnPassant: (square: Square | null) => void;
  
  loadSetup: (setup: PositionSetup) => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
}


function placed(setup: PositionSetup, square: Square, piece: PieceCode): PositionSetup {
  return withPiece(withoutCastlingOf(setup, square, setup.pieces[square]), square, piece);
}


function cleared(setup: PositionSetup, square: Square): PositionSetup {
  return withoutPiece(withoutCastlingOf(setup, square, setup.pieces[square]), square);
}


export function useBoardSetup(initial: PositionSetup): BoardSetup {
  const [history, setHistory] = useState<SetupHistory>(() => historyOf(initial));
  const [tool, setTool] = useState<EditorTool>(HAND_TOOL);
  const setup = currentSetup(history);
  const fen = useMemo(() => fenOfSetup(setup), [setup]);

  
  const update = useCallback((change: (setup: PositionSetup) => PositionSetup) => {
    setHistory((current) => pushHistory(current, change(currentSetup(current))));
  }, []);

  const pickTool = useCallback((next: EditorTool) => {
    
    setTool((current) => (sameTool(current, next) ? HAND_TOOL : next));
  }, []);

  const selectTool = useCallback((next: EditorTool) => setTool(next), []);

  const clickSquare = useCallback(
    (value: string) => {
      const square = squareOf(value);
      
      if (!square || tool.kind === 'hand') return;
      const piece = tool.kind === 'piece' ? tool.piece : null;
      update((current) => (piece ? placed(current, square, piece) : cleared(current, square)));
    },
    [tool, update],
  );

  const removePiece = useCallback(
    (value: string) => {
      const square = squareOf(value);
      if (!square) return;
      update((current) => cleared(current, square));
    },
    [update],
  );

  const placePiece = useCallback(
    (square: Square, piece: PieceCode) => update((current) => placed(current, square, piece)),
    [update],
  );

  const movePiece = useCallback(
    (from: string, to: string) => {
      const source = squareOf(from);
      const target = squareOf(to);
      if (!source || !target || source === target) return;
      update((current) => {
        const piece = current.pieces[source];
        
        if (!piece) return current;
        return placed(cleared(current, source), target, piece);
      });
    },
    [update],
  );

  const undo = useCallback(() => setHistory(undoHistory), []);
  const redo = useCallback(() => setHistory(redoHistory), []);

  const setTurn = useCallback(
    (side: SetupSide) => update((current) => withTurn(current, side)),
    [update],
  );

  const toggleCastling = useCallback(
    (flag: CastlingFlag) =>
      update((current) => withCastling(current, flag, !current.castling[flag])),
    [update],
  );

  const setEnPassant = useCallback(
    (square: Square | null) => update((current) => withEnPassant(current, square)),
    [update],
  );

  const loadSetup = useCallback((next: PositionSetup) => update(() => next), [update]);

  return {
    setup,
    fen,
    tool,
    pickTool,
    selectTool,
    clickSquare,
    removePiece,
    placePiece,
    movePiece,
    setTurn,
    toggleCastling,
    setEnPassant,
    loadSetup,
    canUndo: canUndo(history),
    canRedo: canRedo(history),
    undo,
    redo,
  };
}
