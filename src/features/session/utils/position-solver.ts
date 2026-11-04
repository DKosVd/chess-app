import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { PositionResult } from '@/api/session';
import { isMateMove, parseUci } from '@/features/board/utils/chess-utils';
import {
  BOARD_ANIMATION_MS,
  HINT,
  MOVE_MARK_MS,
  WRONG_REVERT_MS,
} from '@/features/board/constants';
import type { LastMoveMark } from '@/features/board/components/move-verdict-badge';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import {
  solveLimitOf,
  type SolutionLine,
  type SolutionNode,
} from '@/features/board/utils/solution';

export type SolveFeedback = 'idle' | 'wrong' | 'alternative';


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
  
  uci: string;
}


const NO_HINT_SQUARES: readonly string[] = [];


function mainNode(nodes: SolutionNode[], uci: string): SolutionNode | undefined {
  return nodes.find((n) => n.uciMove === uci);
}


function alternativeNode(nodes: SolutionNode[], uci: string): SolutionNode | undefined {
  return nodes.find((n) => (n.acceptedAlternatives ?? []).includes(uci));
}



export interface SolverPolicy {
  
  mateWins?: boolean;
  
  warnAlternatives?: boolean;
}

export function usePositionSolver(
  line: SolutionLine,
  onFinish: (attempt: SolvedAttempt) => void,
  policy: SolverPolicy = {},
) {
  const { mateWins = false, warnAlternatives = false } = policy;
  const game = useChessGame(line.fen);
  const [feedback, setFeedback] = useState<SolveFeedback>('idle');
  
  const [lastMoveMark, setLastMoveMark] = useState<LastMoveMark | null>(null);
  const [pieceHint, setPieceHint] = useState<readonly string[]>(NO_HINT_SQUARES);
  const [moveHint, setMoveHint] = useState<string | null>(null);
  
  const [hintUsed, setHintUsed] = useState(false);
  
  const [wordsShown, setWordsShown] = useState(false);

  const childrenRef = useRef<SolutionNode[]>(line.tree.rootChildren);
  
  const solveAfter = solveLimitOf(line.movesToSolve);
  const pathRef = useRef<string[]>([]);
  const wrongRef = useRef<string[]>([]);
  const errorRef = useRef(false);
  const pieceHintRef = useRef(false);
  const moveHintRef = useRef(false);
  const attemptsRef = useRef(0);
  const startedAtRef = useRef(Date.now());
  
  const reportedRef = useRef(false);
  
  const closedRef = useRef(false);
  
  const revertRef = useRef<number | null>(null);

  const clearRevert = useCallback(() => {
    if (revertRef.current !== null) {
      window.clearTimeout(revertRef.current);
      revertRef.current = null;
    }
  }, []);
  
  useEffect(() => clearRevert, [clearRevert]);

  const candidates = (): SolutionNode[] => childrenRef.current;
  const hintCandidateUci = (): string | undefined => candidates()[0]?.uciMove;

  
  const acceptUcis = (): string[] =>
    warnAlternatives
      ? candidates().map((node) => node.uciMove)
      : candidates().flatMap((node) => [node.uciMove, ...(node.acceptedAlternatives ?? [])]);

  
  const hintPieceSquares = (): string[] =>
    [...new Set(acceptUcis().map((uci) => parseUci(uci).from))].sort();

  
  const snapshot = useCallback(
    (): Omit<SolvedAttempt, 'result'> => ({
      hadError: errorRef.current,
      hintPieceUsed: pieceHintRef.current,
      hintMoveUsed: moveHintRef.current,
      wrongMoves: wrongRef.current,
      attemptCount: attemptsRef.current,
      pathNodeIds: pathRef.current,
      timeSpentSeconds: Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
    }),
    [],
  );

  const finish = useCallback(
    (result: PositionResult, keepPlaying = false) => {
      if (reportedRef.current) return;
      reportedRef.current = true;
      
      if (!keepPlaying) closedRef.current = true;
      clearRevert();
      
      game.cancelSequence();
      onFinish({ result, ...snapshot() });
    },
    [clearRevert, onFinish, snapshot],
  );

  
  const solvedResult = useCallback((): PositionResult => {
    if (errorRef.current) return 'SOLVED_AFTER_ERROR';
    if (pieceHintRef.current || moveHintRef.current) return 'SOLVED_WITH_HELP';
    return 'SOLVED';
  }, []);

  
  const playAndRevert = useCallback(
    (uci: string): boolean => {
      const pliesBefore = game.moveHistory.length;
      const played = game.play(uci);
      revertRef.current = window.setTimeout(() => {
        revertRef.current = null;
        if (played) game.truncateTo(pliesBefore);
        
        setFeedback((current) => (current === 'wrong' ? current : 'idle'));
        
        
        
        
        setLastMoveMark(null);
      }, WRONG_REVERT_MS);
      return played !== null;
    },
    [game],
  );

  
  const makeMove = useCallback(
    (source: string, target: string, promotion?: string): boolean => {
      if (closedRef.current || revertRef.current !== null) return false;
      const uci = `${source}${target}${promotion ?? ''}`;
      const fenBefore = game.fen;
      const main = mainNode(candidates(), uci);
      
      
      const alternative = main ? undefined : alternativeNode(candidates(), uci);
      const node = warnAlternatives ? main : (main ?? alternative);
      attemptsRef.current += 1;

      
      
      
      if (!node && mateWins && isMateMove(fenBefore, uci)) {
        if (game.play(uci) === null) return false;
        setLastMoveMark({ square: target, verdict: 'correct' });
        finish(solvedResult());
        return true;
      }

      if (!node) {
        
        
        
        if (warnAlternatives && alternative) {
          setFeedback('alternative');
          setLastMoveMark({ square: target, verdict: 'neutral' });
          return playAndRevert(uci);
        }
        errorRef.current = true;
        wrongRef.current = [...wrongRef.current, uci];
        setFeedback('wrong');
        setLastMoveMark({ square: target, verdict: 'wrong' });
        return playAndRevert(uci);
      }

      
      const played = game.play(uci);
      if (!played) return false;
      
      setFeedback('idle');
      setLastMoveMark({ square: target, verdict: 'correct' });
      pathRef.current = [...pathRef.current, node.id];
      
      
      
      
      setPieceHint(NO_HINT_SQUARES);
      setMoveHint(null);

      const children = node.children ?? [];
      const replyUci = node.replyUci ?? null;

      
      
      
      if (solveAfter !== null && pathRef.current.length >= solveAfter) {
        finish(solvedResult(), true);
      }

      if (children.length === 0 && !replyUci) {
        finish(solvedResult());
        return true;
      }

      
      
      
      if (replyUci) game.playSequence([replyUci], BOARD_ANIMATION_MS);
      childrenRef.current = children;
      return true;
    },
    [finish, mateWins, playAndRevert, solveAfter, solvedResult, warnAlternatives],
  );

  const input = useBoardInput({
    fen: game.fen,
    onMove: makeMove,
  });

  
  const lineFenRef = useRef(line.fen);
  useEffect(() => {
    if (lineFenRef.current === line.fen) return;
    lineFenRef.current = line.fen;
    clearRevert();
    input.clearSelection();
    setFeedback('idle');
    setLastMoveMark(null);
    setPieceHint(NO_HINT_SQUARES);
    setMoveHint(null);
    setHintUsed(false);
    setWordsShown(false);
    childrenRef.current = line.tree.rootChildren;
    pathRef.current = [];
    wrongRef.current = [];
    errorRef.current = false;
    pieceHintRef.current = false;
    moveHintRef.current = false;
    attemptsRef.current = 0;
    startedAtRef.current = Date.now();
    reportedRef.current = false;
    closedRef.current = false;
  }, [clearRevert, input.clearSelection, line.fen, line.tree.rootChildren]);

  
  useEffect(() => {
    if (lastMoveMark === null) return;
    const timer = window.setTimeout(() => setLastMoveMark(null), MOVE_MARK_MS);
    return () => window.clearTimeout(timer);
  }, [lastMoveMark]);

  
  const hintPiece = useCallback(() => {
    if (reportedRef.current) return;
    pieceHintRef.current = true;
    setHintUsed(true);
    const squares = hintPieceSquares();
    if (squares.length > 0) {
      setPieceHint(squares);
      setFeedback('idle');
    }
  }, []);

  
  const hintMove = useCallback(() => {
    if (reportedRef.current) return;
    moveHintRef.current = true;
    setHintUsed(true);
    const uci = hintCandidateUci();
    if (uci) setMoveHint(uci);
  }, []);

  
  const hintWords = useCallback(() => {
    if (reportedRef.current) return;
    pieceHintRef.current = true;
    setHintUsed(true);
    setWordsShown(true);
  }, []);

  const skip = useCallback(() => {
    input.clearSelection();
    finish('SKIPPED');
  }, [input, finish]);

  
  const moveHistory = useMemo<MoveRecord[]>(
    () =>
      game.moveHistory.map((m) => ({
        san: m.san,
        color: m.color,
        uci: `${m.from}${m.to}${m.promotion ?? ''}`,
      })),
    
    [game.fen],
  );

  
  
  
  const squareStyles = useMemo<Record<string, CSSProperties>>(() => {
    const styles: Record<string, CSSProperties> = {};
    for (const square of pieceHint) {
      styles[square] = { backgroundColor: HINT.piece };
    }
    if (moveHint) {
      styles[moveHint.slice(0, 2)] = { backgroundColor: HINT.moveFrom };
      styles[moveHint.slice(2, 4)] = { backgroundColor: HINT.moveTo };
    }
    return { ...styles, ...input.squareStyles };
  }, [pieceHint, moveHint, input.squareStyles]);

  return {
    fen: game.fen,
    feedback,
    lastMoveMark,
    pieceHint,
    moveHint,
    
    hintUsed,
    
    wordsShown,
    moveHistory,
    selectedFrom: input.selectedFrom,
    squareStyles,
    makeDrop: input.makeDrop,
    makeMove,
    selectSquare: input.selectSquare,
    clearSelection: input.clearSelection,
    promotion: input.pendingPromotion,
    pickPromotion: input.promote,
    cancelPromotion: input.cancelPromotion,
    hintPiece,
    hintWords,
    hintMove,
    skip,
    snapshot,
  };
}
