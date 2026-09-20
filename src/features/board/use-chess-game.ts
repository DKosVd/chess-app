import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Move, type Square } from 'chess.js';
import { playOn, turnOf, type Side } from './chess-utils';


export interface UseChessGameResult {
  
  fen: string;
  
  turn: Side;
  
  sanHistory: string[];
  
  moveHistory: Move[];
  
  tryMove: (uci: string) => Move | null;
  
  play: (uci: string) => Move | null;
  
  currentFen: () => string;
  
  currentSans: () => string[];
  
  setPosition: (fen: string) => void;
  
  setLine: (fen: string, moves: readonly string[]) => void;
  
  truncateTo: (plies: number) => void;
  
  legalTargetsFrom: (from: string) => string[];
  
  pieceAt: (square: string) => { type: string; color: Side } | null;
}


function buildGame(startFen: string, moves: readonly string[] = []): Chess {
  const chess = new Chess(startFen);
  for (const uci of moves) {
    if (!playOn(chess, uci)) break;
  }
  return chess;
}


export function useChessGame(
  startFen: string,
  startMoves: readonly string[] = [],
): UseChessGameResult {
  const gameRef = useRef<Chess | null>(null);
  if (gameRef.current === null) gameRef.current = buildGame(startFen, startMoves);

  
  
  const [fen, setFen] = useState<string>(() => gameRef.current!.fen());

  
  const startFenRef = useRef(startFen);
  useEffect(() => {
    if (startFenRef.current === startFen) return;
    startFenRef.current = startFen;
    gameRef.current = new Chess(startFen);
    setFen(gameRef.current.fen());
  }, [startFen]);

  
  const play = useCallback((uci: string): Move | null => {
    const game = gameRef.current;
    if (!game) return null;
    const move = playOn(game, uci);
    if (move) setFen(game.fen());
    return move;
  }, []);

  
  const tryMove = useCallback((uci: string): Move | null => {
    const game = gameRef.current;
    if (!game) return null;
    return playOn(new Chess(game.fen()), uci);
  }, []);

  
  const setPosition = useCallback((nextFen: string) => {
    startFenRef.current = nextFen;
    gameRef.current = new Chess(nextFen);
    setFen(gameRef.current.fen());
  }, []);

  
  const setLine = useCallback((nextFen: string, moves: readonly string[]) => {
    startFenRef.current = nextFen;
    gameRef.current = buildGame(nextFen, moves);
    setFen(gameRef.current.fen());
  }, []);

  
  const currentFen = useCallback((): string => gameRef.current!.fen(), []);

  
  const currentSans = useCallback((): string[] => gameRef.current!.history(), []);

  
  const truncateTo = useCallback((plies: number): void => {
    const game = gameRef.current;
    if (!game) return;
    let length = game.history().length;
    let undone = false;
    while (length > plies && game.undo()) {
      length -= 1;
      undone = true;
    }
    if (undone) setFen(game.fen());
  }, []);

  const legalTargetsFrom = useCallback((from: string): string[] => {
    const game = gameRef.current;
    if (!game) return [];
    return game.moves({ square: from as Square, verbose: true }).map((m) => m.to as string);
  }, []);

  
  const pieceAt = useCallback((square: string): { type: string; color: Side } | null => {
    const game = gameRef.current;
    if (!game) return null;
    const piece = game.get(square as Square);
    return piece ? { type: piece.type, color: piece.color } : null;
  }, []);

  
  
  
  
  
  const game = gameRef.current!;
  const moveHistory = useMemo(() => game.history({ verbose: true }), [game, fen]);
  const sanHistory = useMemo(() => moveHistory.map((move) => move.san), [moveHistory]);
  const turn = turnOf(fen);

  
  return useMemo(
    () => ({
      fen,
      turn,
      sanHistory,
      moveHistory,
      tryMove,
      play,
      currentFen,
      currentSans,
      setPosition,
      setLine,
      truncateTo,
      legalTargetsFrom,
      pieceAt,
    }),
    [
      fen,
      turn,
      sanHistory,
      moveHistory,
      tryMove,
      play,
      currentFen,
      currentSans,
      setPosition,
      setLine,
      truncateTo,
      legalTargetsFrom,
      pieceAt,
    ],
  );
}
