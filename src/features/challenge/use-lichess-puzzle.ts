import { useCallback, useRef, useState, type CSSProperties } from 'react';
import { Chess } from 'chess.js';
import type { LichessPuzzle } from '@/api/challenge';

export type PuzzlePhase = 'solving' | 'solved' | 'failed';
export type PuzzleResult = 'correct' | 'wrong';


function turnOf(fen: string): 'w' | 'b' {
  return (fen.split(' ')[1] ?? 'w') === 'b' ? 'b' : 'w';
}


function tryApply(fen: string, uci: string): string | null {
  try {
    const chess = new Chess(fen);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length > 4 ? (uci[4] as 'q' | 'r' | 'b' | 'n') : undefined;
    const move = chess.move({ from, to, promotion });
    if (!move) return null;
    return chess.fen();
  } catch {
    return null;
  }
}

function sanOf(fen: string, uci: string): string | null {
  const next = tryApply(fen, uci);
  if (!next) return null;
  try {
    const chess = new Chess(fen);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length > 4 ? (uci[4] as 'q' | 'r' | 'b' | 'n') : undefined;
    const move = chess.move({ from, to, promotion });
    return move?.san ?? null;
  } catch {
    return null;
  }
}

function promotionFor(piece: string, target: string): string | undefined {
  const color = piece[0];
  const kind = piece[1];
  const lastRank = target[1];
  if (kind === 'P') {
    if (color === 'w' && lastRank === '8') return 'q';
    if (color === 'b' && lastRank === '1') return 'q';
  }
  return undefined;
}


export function useLichessPuzzle(
  puzzle: LichessPuzzle,
  onDone: (result: PuzzleResult) => void,
) {
  const ucis = puzzle.moves.trim().split(/\s+/).filter(Boolean);
  const userColor: 'w' | 'b' = turnOf(puzzle.fen) === 'w' ? 'b' : 'w';

  
  const [fen, setFen] = useState<string>(() => {
    const first = ucis[0];
    return first ? tryApply(puzzle.fen, first) ?? puzzle.fen : puzzle.fen;
  });
  const [expectedIdx, setExpectedIdx] = useState(1);
  const [phase, setPhase] = useState<PuzzlePhase>('solving');
  const [feedback, setFeedback] = useState<'idle' | 'wrong'>('idle');
  const [wrongSan, setWrongSan] = useState<string | null>(null);
  const [selectedFrom, setSelectedFrom] = useState<string | null>(null);

  const doneRef = useRef(false);
  const fenBeforeMoveRef = useRef<string>(fen);
  const ucisRef = useRef(ucis);
  const expectedIdxRef = useRef(1);
  expectedIdxRef.current = expectedIdx;
  fenBeforeMoveRef.current = fen;

  const finish = useCallback(
    (result: PuzzleResult, san?: string | null) => {
      if (doneRef.current) return;
      doneRef.current = true;
      setSelectedFrom(null);
      setWrongSan(san ?? null);
      setPhase(result === 'correct' ? 'solved' : 'failed');
      onDone(result);
    },
    [onDone],
  );

  
  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (phase !== 'solving' || doneRef.current) return false;
      const uci = `${from}${to}${promotion ?? ''}`;
      
      try {
        const probe = new Chess(fen);
        const piece = probe.get(from as never);
        if (!piece || piece.color !== userColor) return false;
      } catch {
        return false;
      }
      const nextFen = tryApply(fen, uci);
      if (!nextFen) return false;

      const fenBefore = fenBeforeMoveRef.current;
      const expected = ucisRef.current[expectedIdxRef.current];

      if (uci === expected) {
        
        let finalFen = nextFen;
        const afterOpponentIdx = expectedIdxRef.current + 1;
        const hasOpponentMove = afterOpponentIdx < ucisRef.current.length;
        if (hasOpponentMove) {
          const oppFen = tryApply(finalFen, ucisRef.current[afterOpponentIdx]);
          if (oppFen) finalFen = oppFen;
        }
        setFen(finalFen);
        setFeedback('idle');

        const nextIdx = afterOpponentIdx + 1;
        if (nextIdx >= ucisRef.current.length) {
          
          finish('correct');
        } else {
          setExpectedIdx(nextIdx);
          setSelectedFrom(null);
        }
        return true;
      }

      
      
      setFen(nextFen);
      setFeedback('wrong');
      const expectedSan = sanOf(fenBefore, expected ?? '');
      finish('wrong', expectedSan);
      return true;
    },
    [fen, phase, finish],
  );

  const makeDrop = useCallback(
    (sourceSquare: string, targetSquare: string, pieceType: string): boolean => {
      if (!targetSquare) return false;
      const promotion = promotionFor(pieceType, targetSquare);
      return makeMove(sourceSquare, targetSquare, promotion);
    },
    [makeMove],
  );

  
  const legalTargets = useCallback(
    (from: string): string[] => {
      try {
        const chess = new Chess(fen);
        return chess
          .moves({ square: from as never, verbose: true })
          .map((m) => m.to as string);
      } catch {
        return [];
      }
    },
    [fen],
  );

  
  const selectSquare = useCallback(
    (square: string, pieceType: string | null): void => {
      if (phase !== 'solving' || doneRef.current) return;
      const isOwnPiece = pieceType !== null && pieceType[0] === userColor;

      if (selectedFrom === null) {
        if (isOwnPiece && legalTargets(square).length > 0) setSelectedFrom(square);
        return;
      }
      if (square === selectedFrom) {
        setSelectedFrom(null);
        return;
      }
      if (legalTargets(selectedFrom).includes(square)) {
        const promotion = promotionFor(`${userColor}P`, square);
        const ok = makeMove(selectedFrom, square, promotion);
        if (ok) setSelectedFrom(null);
        return;
      }
      setSelectedFrom(null);
      if (isOwnPiece && legalTargets(square).length > 0) setSelectedFrom(square);
    },
    [phase, selectedFrom, legalTargets, makeMove, userColor],
  );

  const targets = selectedFrom ? legalTargets(selectedFrom) : [];
  const squareStyles: Record<string, CSSProperties> = {};
  if (selectedFrom) {
    squareStyles[selectedFrom] = { boxShadow: 'inset 0 0 0 4px rgba(127, 167, 220, 0.9)' };
  }
  for (const target of targets) {
    if (target === selectedFrom) continue;
    squareStyles[target] = { boxShadow: 'inset 0 0 0 3px rgba(83, 179, 131, 0.45)' };
  }

  return {
    fen,
    userColor,
    phase,
    feedback,
    wrongSan,
    squareStyles,
    makeDrop,
    makeMove,
    selectSquare,
  };
}
