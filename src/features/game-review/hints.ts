import { Chess, type Move, type PieceSymbol } from 'chess.js';
import { STR } from '@/ui/strings';
import type { MoveLabel } from './classification';
import {
  PIECE_VALUE,
  detectDiscoveredCheck,
  detectFork,
  detectHangingPiece,
  detectPin,
  isPassedPawn,
  netGain,
  type AttackedPiece,
} from './tactics';




const GOOD_LABELS: ReadonlySet<MoveLabel> = new Set<MoveLabel>([
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
]);


const OPENING_PLIES = 20;


const CAPTURE_MIN_VALUE = 3;


const PLACEHOLDER_RE = /\{(\w+)\}/g;

function fill(template: string, values: Record<string, string>): string {
  
  
  return template.replace(PLACEHOLDER_RE, (_, key: string) => values[key]);
}


function pieceName(type: PieceSymbol): string {
  return STR.gameReview.pieceNom[type];
}


function pieceAccusative(type: PieceSymbol): string {
  return STR.gameReview.pieceAcc[type];
}


function joinPieces(pieces: readonly AttackedPiece[]): string {
  const names = pieces.map((piece) => pieceName(piece.type));
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} и ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} и ${names[names.length - 1]}`;
}

export interface MoveHintInput {
  
  fenBefore: string;
  
  fenAfter: string;
  
  move: Move;
  
  ply: number;
  
  label: MoveLabel | null;
  
  isSacrifice: boolean;
  
  bestMoveSan: string | null;
}


function badFallback(label: MoveLabel, bestMoveSan: string | null): string {
  const hints = STR.gameReview.hints;
  if (label === 'miss')
    return bestMoveSan ? fill(hints.miss, { best: bestMoveSan }) : hints.missShort;
  if (label === 'blunder') {
    return bestMoveSan ? fill(hints.blunder, { best: bestMoveSan }) : hints.blunderShort;
  }
  if (label === 'mistake') {
    return bestMoveSan ? fill(hints.mistake, { best: bestMoveSan }) : hints.mistakeShort;
  }
  return bestMoveSan ? fill(hints.inaccuracy, { best: bestMoveSan }) : hints.inaccuracyShort;
}


function goodFallback(label: MoveLabel): string {
  const hints = STR.gameReview.hints;
  switch (label) {
    case 'brilliant':
      return hints.brilliant;
    case 'great':
      return hints.great;
    case 'best':
      return hints.best;
    case 'excellent':
      return hints.excellent;
    default:
      return hints.good;
  }
}


export function buildMoveHint(input: MoveHintInput): string {
  const { fenBefore, fenAfter, move, ply, label, isSacrifice, bestMoveSan } = input;
  if (!label) return '';

  let before: Chess;
  let after: Chess;
  try {
    before = new Chess(fenBefore);
    after = new Chess(fenAfter);
  } catch {
    
    return '';
  }

  if (after.isCheckmate()) return STR.gameReview.hints.mate;

  const moverColor = move.color;

  if (!GOOD_LABELS.has(label)) {
    
    
    if (label === 'miss') return badFallback(label, bestMoveSan);
    const hanging = detectHangingPiece(after);
    if (hanging) {
      
      return fill(STR.gameReview.hints.hanging, {
        piece: pieceName(hanging.type),
        square: hanging.square,
      });
    }
    return badFallback(label, bestMoveSan);
  }

  const fork = detectFork(after, move.to, moverColor);
  if (fork && netGain(after, move.to) <= 0) {
    return fork.royal
      ? fill(STR.gameReview.hints.forkRoyal, {
          pieces: joinPieces(fork.targets.filter((target) => target.type !== 'k')),
        })
      : fill(STR.gameReview.hints.fork, { pieces: joinPieces(fork.targets) });
  }

  if (detectPin(after, move.to, moverColor)) return STR.gameReview.hints.pin;

  if (detectDiscoveredCheck(before, after, moverColor, move.to)) {
    return STR.gameReview.hints.discoveredCheck;
  }

  if (isSacrifice) return STR.gameReview.hints.sacrifice;

  if (move.captured && PIECE_VALUE[move.captured] >= CAPTURE_MIN_VALUE) {
    return fill(STR.gameReview.hints.capture, { piece: pieceAccusative(move.captured) });
  }

  if (isPassedPawn(after, move.to, moverColor)) {
    return STR.gameReview.hints.passedPawn;
  }

  if (move.isKingsideCastle() || move.isQueensideCastle()) {
    return STR.gameReview.hints.castle;
  }

  if (ply <= OPENING_PLIES) {
    if (move.piece === 'p' && ['d4', 'd5', 'e4', 'e5'].includes(move.to)) {
      return STR.gameReview.hints.center;
    }
    if (
      (move.piece === 'n' || move.piece === 'b') &&
      move.from[1] === (moverColor === 'w' ? '1' : '8')
    ) {
      return STR.gameReview.hints.develop;
    }
  }

  return goodFallback(label);
}
