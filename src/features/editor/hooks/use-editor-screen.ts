import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';
import { useLocation, useSearch } from 'wouter';
import { readFenParam } from '@/features/analysis/constants';
import { mergeSquareStyles } from '@/features/board/utils/board-marks';
import { orientationForSide } from '@/features/board/utils/chess-utils';
import { useBoardFlip, type BoardFlipState } from '@/features/board/hooks/use-board-flip';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import type { BoardLook } from '@/features/board-prefs/utils/appearance';
import type { SelectOption } from '@/components/ui/select';
import {
  EMPTY_SETUP,
  START_SETUP,
  enPassantOptions,
  type PieceCode,
  type SetupSide,
  type Square,
} from '@/lib/board-setup';
import { copyToClipboard } from '@/lib/clipboard';
import { checkPosition } from '@/lib/position-check';
import { STR } from '@/ui/strings';
import { flawText } from '@/features/editor/constants';
import { editorHref, readSetupParam } from '@/features/editor/utils/editor-link';
import { useBoardSetup, type BoardSetup } from './use-board-setup';
import { useEditorKeyboard, type EditorKeyboard } from './use-editor-keyboard';
import { useEditorShortcuts } from './use-editor-shortcuts';
import { useFenField, type FenField } from './use-fen-field';
import { usePaletteDrag, type PaletteDrag } from './use-palette-drag';


const ANY_PIECE = () => true;


const COPIED_FEEDBACK_MS = 2000;


export interface EditorBoardView {
  fen: string;
  orientation: 'white' | 'black';
  
  look: BoardLook;
  showNotation: boolean;
  
  onSquareClick: (square: string) => void;
  
  onPieceDrop: (from: string, to: string) => boolean;
  
  onPieceDropOutside: (from: string) => boolean;
  
  onSquareRightClick: (square: string) => void;
  
  squareStyles: Record<string, CSSProperties>;
  
  canDragPiece: (pieceType: string, square: string) => boolean;
}


export interface EditorAnalysis {
  ok: boolean;
  
  reason: string | null;
}


export interface EditorScreen {
  board: EditorBoardView;
  setup: BoardSetup;
  
  fen: string;
  
  shareUrl: string;
  
  flip: BoardFlipState;
  
  topSide: SetupSide;
  
  bottomSide: SetupSide;
  
  analysis: EditorAnalysis;
  
  keyboard: EditorKeyboard;
  
  boardRef: RefObject<HTMLDivElement | null>;
  
  paletteDrag: PaletteDrag;
  
  copiedNotice: string | null;
  
  enPassantChoices: SelectOption[];
  
  fenField: FenField;
  
  error: string | null;
  copyFen: () => void;
  copyLink: () => void;
  
  toStart: () => void;
  
  toClear: () => void;
}


export function useEditorScreen(): EditorScreen {
  const search = useSearch();
  const [, navigate] = useLocation();
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  const flip = useBoardFlip();

  
  const [initial] = useState(() => readSetupParam(search));
  const setup = useBoardSetup(initial.kind === 'setup' ? initial.setup : START_SETUP);
  const [error, setError] = useState<string | null>(
    initial.kind === 'broken' ? STR.editor.linkBroken : null,
  );
  
  const openedFen = useRef(setup.fen);
  const { fen } = setup;

  
  useEffect(() => {
    if (readFenParam(search) === fen) return;
    navigate(editorHref(fen), { replace: true });
  }, [search, fen, navigate]);

  
  useEffect(() => {
    if (fen !== openedFen.current) setError(null);
  }, [fen]);

  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const copiedTimer = useRef(0);
  
  useEffect(
    () => () => {
      window.clearTimeout(copiedTimer.current);
    },
    [],
  );

  const copy = useCallback((notice: string, value: string) => {
    void (async () => {
      try {
        
        
        await copyToClipboard(value);
        setCopiedNotice(notice);
        window.clearTimeout(copiedTimer.current);
        copiedTimer.current = window.setTimeout(() => setCopiedNotice(null), COPIED_FEEDBACK_MS);
      } catch {
        setError(STR.editor.copyFailed);
      }
    })();
  }, []);

  const shareUrl = useMemo(
    () => new URL(editorHref(fen), window.location.origin).toString(),
    [fen],
  );
  const copyFen = useCallback(() => copy(STR.editor.copiedFen, fen), [copy, fen]);
  const copyLink = useCallback(() => copy(STR.editor.copiedLink, shareUrl), [copy, shareUrl]);

  const { loadSetup } = setup;
  const toStart = useCallback(() => loadSetup(START_SETUP), [loadSetup]);
  const toClear = useCallback(() => loadSetup(EMPTY_SETUP), [loadSetup]);
  
  const fenField = useFenField({ fen, onLoad: loadSetup });

  
  useEditorShortcuts({
    undo: setup.undo,
    redo: setup.redo,
    canUndo: setup.canUndo,
    canRedo: setup.canRedo,
  });

  
  const check = useMemo(() => checkPosition(setup.setup), [setup.setup]);
  const analysis = useMemo<EditorAnalysis>(
    () => (check.ok ? { ok: true, reason: null } : { ok: false, reason: flawText(check.flaw) }),
    [check],
  );

  
  const enPassantChoices = useMemo<SelectOption[]>(() => {
    const squares = enPassantOptions(setup.setup.turn);
    return [
      { value: '', label: STR.editor.enPassantNone },
      ...squares.map((square) => ({ value: square, label: square })),
    ];
  }, [setup.setup.turn]);

  
  const orientation = orientationForSide('w', flip.flipped);
  const bottomSide: SetupSide = orientation === 'white' ? 'w' : 'b';
  const topSide: SetupSide = orientation === 'white' ? 'b' : 'w';

  const { clickSquare, movePiece, removePiece } = setup;
  const onPieceDrop = useMemo(
    () => (from: string, to: string) => {
      movePiece(from, to);
      
      
      return true;
    },
    [movePiece],
  );

  
  const onPieceDropOutside = useCallback(
    (from: string) => {
      removePiece(from);
      return true;
    },
    [removePiece],
  );

  const { pickTool } = setup;
  const keyboard = useEditorKeyboard({
    setup: setup.setup,
    look,
    orientation,
    onTool: pickTool,
    onPlace: clickSquare,
    onRemove: removePiece,
  });

  
  const boardRef = useRef<HTMLDivElement | null>(null);
  const { placePiece, selectTool } = setup;
  
  const dropPiece = useCallback(
    (square: Square, piece: PieceCode) => {
      placePiece(square, piece);
      selectTool({ kind: 'piece', piece });
    },
    [placePiece, selectTool],
  );
  const paletteDrag = usePaletteDrag({
    boardRef,
    orientation,
    onDrop: dropPiece,
  });

  
  const dragSquare = paletteDrag.drag?.square ?? null;
  const squareStyles = useMemo(
    () =>
      mergeSquareStyles(
        keyboard.cursorStyles,
        dragSquare ? { [dragSquare]: { backgroundColor: look.activeSoft } } : undefined,
      ),
    [keyboard.cursorStyles, dragSquare, look.activeSoft],
  );

  const board = useMemo<EditorBoardView>(
    () => ({
      fen,
      orientation,
      look,
      showNotation: prefs.showNotation,
      onSquareClick: clickSquare,
      onPieceDrop,
      onPieceDropOutside,
      onSquareRightClick: removePiece,
      squareStyles,
      canDragPiece: ANY_PIECE,
    }),
    [
      fen,
      orientation,
      look,
      prefs.showNotation,
      clickSquare,
      onPieceDrop,
      onPieceDropOutside,
      removePiece,
      squareStyles,
    ],
  );

  return {
    board,
    setup,
    fen,
    shareUrl,
    flip,
    topSide,
    bottomSide,
    analysis,
    keyboard,
    boardRef,
    paletteDrag,
    copiedNotice,
    enPassantChoices,
    fenField,
    error,
    copyFen,
    copyLink,
    toStart,
    toClear,
  };
}
