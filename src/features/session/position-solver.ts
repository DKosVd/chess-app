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


export interface MoveRecord {
  san: string;
  color: 'w' | 'b';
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


function moveWithSan(fen: string, uci: string): { fen: string; san: string } | null {
  try {
    const chess = new Chess(fen);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length > 4 ? uci[4] : undefined;
    const move = chess.move({ from, to, promotion });
    if (!move) return null;
    return { fen: chess.fen(), san: move.san };
  } catch {
    return null;
  }
}


function turnOf(fen: string): 'w' | 'b' {
  return fen.split(' ')[1] === 'b' ? 'b' : 'w';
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


function candidatesByFrom(nodes: SolutionNode[]): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const node of nodes) {
    for (const uci of [node.uciMove, ...(node.acceptedAlternatives ?? [])]) {
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const targets = map.get(from) ?? [];
      targets.push(to);
      map.set(from, targets);
    }
  }
  return map;
}


export function usePositionSolver(
  position: Position,
  onFinish: (attempt: SolvedAttempt) => void,
) {
  const [fen, setFen] = useState(position.fen);
  const [feedback, setFeedback] = useState<SolveFeedback>('idle');
  const [pieceHint, setPieceHint] = useState<string | null>(null);
  const [moveHint, setMoveHint] = useState<string | null>(null);
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>([]);
  const [selectedFrom, setSelectedFrom] = useState<string | null>(null);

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

  const recordMove = useCallback((san: string, color: 'w' | 'b') => {
    setMoveHistory((prev) => [...prev, { san, color }]);
  }, []);

  const finish = useCallback(
    (result: PositionResult) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setSelectedFrom(null);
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
      const playerSan = node.san ?? moveWithSan(fen, uci)?.san;
      if (playerSan) recordMove(playerSan, turnOf(fen));
      pathRef.current = [...pathRef.current, node.id];

      const children = node.children ?? [];
      const replyUci = node.replyUci ?? null;

      
      
      
      
      if (children.length === 0 && !replyUci) {
        setFen(afterPlayer);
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
        const reply = moveWithSan(nextFen, replyUci);
        if (reply) {
          nextFen = reply.fen;
          recordMove(reply.san, turnOf(afterPlayer) === 'w' ? 'b' : 'w');
        }
      }
      childrenRef.current = children;
      setFen(nextFen);
      return true;
    },
    [fen, finish, recordMove],
  );

  const makeDrop = useCallback(
    (sourceSquare: string, targetSquare: string, pieceType: string): boolean => {
      if (!targetSquare) return false;
      const promotion = promotionFor(pieceType, targetSquare);
      return makeMove(sourceSquare, targetSquare, promotion);
    },
    [makeMove],
  );

  
  const targetsFor = useCallback(
    (from: string): string[] => candidatesByFrom(childrenRef.current).get(from) ?? [],
    [],
  );

  
  const selectSquare = useCallback(
    (square: string, pieceType: string | null): void => {
      if (finishedRef.current) return;
      const turn = turnOf(fen);
      const isOwnPiece = pieceType !== null && pieceType[0] === turn;

      if (selectedFrom === null) {
        
        if (isOwnPiece && targetsFor(square).length > 0) {
          setSelectedFrom(square);
        }
        return;
      }

      if (square === selectedFrom) {
        setSelectedFrom(null);
        return;
      }

      if (targetsFor(selectedFrom).includes(square)) {
        const promotion =
          pieceType && selectedFrom[0] === turn
            ? promotionFor(`${turn}P`, square)
            : undefined;
        const ok = makeMove(selectedFrom, square, promotion);
        if (ok) setSelectedFrom(null);
        return;
      }

      
      setSelectedFrom(null);
      if (isOwnPiece && targetsFor(square).length > 0) {
        setSelectedFrom(square);
      }
    },
    [fen, selectedFrom, targetsFor, makeMove],
  );

  const clearSelection = useCallback(() => setSelectedFrom(null), []);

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
    moveHistory,
    selectedFrom,
    targetsFor,
    makeDrop,
    makeMove,
    selectSquare,
    clearSelection,
    hintPiece,
    hintMove,
    skip,
  };
}
