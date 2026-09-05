import { useCallback, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import type { Position, PositionResult, SolutionNode } from '@/api/session';

export type SolveFeedback = 'idle' | 'wrong';


export interface SolvedAttempt {
  result: PositionResult;
  hadError: boolean;
  hintPieceUsed: boolean;
  hintMoveUsed: boolean;
  wrongMoves: string[];
  attemptCount: number;
  pathNodeIds: string[];
  timeSpentSeconds: number;
}


export function applyUci(fen: string, uci: string): string {
  try {
    const chess = new Chess(fen);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length > 4 ? uci[4] : undefined;
    const move = chess.move({ from, to, promotion });
    if (!move) return fen;
    return chess.fen();
  } catch {
    return fen;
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

function matchNode(nodes: SolutionNode[], uci: string): SolutionNode | undefined {
  return nodes.find(
    (n) =>
      n.uciMove === uci || (n.acceptedAlternatives ?? []).includes(uci),
  );
}


export function usePositionSolver(
  position: Position,
  onFinish: (attempt: SolvedAttempt) => void,
) {
  const [fen, setFen] = useState(position.fen);
  const [feedback, setFeedback] = useState<SolveFeedback>('idle');
  const [pieceHint, setPieceHint] = useState<string | null>(null);
  const [moveHint, setMoveHint] = useState<string | null>(null);

  const childrenRef = useRef<SolutionNode[]>(position.solution.rootChildren);
  const pathRef = useRef<string[]>([]);
  const wrongRef = useRef<string[]>([]);
  const errorRef = useRef(false);
  const pieceHintRef = useRef(false);
  const moveHintRef = useRef(false);
  const attemptsRef = useRef(0);
  const startedAtRef = useRef(Date.now());
  const finishedRef = useRef(false);

  const candidates = (): SolutionNode[] => childrenRef.current;

  const hintCandidateUci = (): string | undefined => candidates()[0]?.uciMove;

  const finish = useCallback(
    (result: PositionResult) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish({
        result,
        hadError: errorRef.current,
        hintPieceUsed: pieceHintRef.current,
        hintMoveUsed: moveHintRef.current,
        wrongMoves: wrongRef.current,
        attemptCount: attemptsRef.current,
        pathNodeIds: pathRef.current,
        timeSpentSeconds: Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
      });
    },
    [onFinish],
  );

  const makeMove = useCallback(
    (source: string, target: string, promotion?: string): boolean => {
      if (finishedRef.current) return false;
      const uci = `${source}${target}${promotion ?? ''}`;
      const node = matchNode(candidates(), uci);
      attemptsRef.current += 1;

      if (!node) {
        errorRef.current = true;
        wrongRef.current = [...wrongRef.current, uci];
        setFeedback('wrong');
        window.setTimeout(() => setFeedback('idle'), 900);
        return false;
      }

      
      const afterPlayer = applyUci(fen, uci);
      pathRef.current = [...pathRef.current, node.id];

      const children = node.children ?? [];
      const replyUci = node.replyUci ?? null;

      if (children.length === 0 && !replyUci) {
        
        const result: PositionResult = errorRef.current
          ? 'SOLVED_AFTER_ERROR'
          : pieceHintRef.current || moveHintRef.current
            ? 'SOLVED_WITH_HELP'
            : 'SOLVED';
        finish(result);
        return true;
      }

      
      let nextFen = afterPlayer;
      if (replyUci) {
        nextFen = applyUci(nextFen, replyUci);
      }
      childrenRef.current = children;
      setFen(nextFen);
      return true;
    },
    [fen, finish],
  );

  const makeDrop = useCallback(
    (sourceSquare: string, targetSquare: string, pieceType: string): boolean => {
      if (!targetSquare) return false;
      const promotion = promotionFor(pieceType, targetSquare);
      return makeMove(sourceSquare, targetSquare, promotion);
    },
    [makeMove],
  );

  const hintPiece = useCallback(() => {
    if (finishedRef.current || pieceHintRef.current) return;
    pieceHintRef.current = true;
    const uci = hintCandidateUci();
    if (uci) {
      setPieceHint(uci.slice(0, 2));
      setFeedback('idle');
    }
  }, []);

  const hintMove = useCallback(() => {
    if (finishedRef.current || moveHintRef.current) return;
    moveHintRef.current = true;
    const uci = hintCandidateUci();
    if (uci) setMoveHint(uci);
  }, []);

  const skip = useCallback(() => {
    finish('SKIPPED');
  }, [finish]);

  return {
    fen,
    feedback,
    pieceHint,
    moveHint,
    makeDrop,
    makeMove,
    hintPiece,
    hintMove,
    skip,
  };
}
