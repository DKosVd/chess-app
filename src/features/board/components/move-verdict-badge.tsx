import { Check, Minus, X } from '@phosphor-icons/react';
import type { PieceBadge } from './interactive-board';
import { STR } from '@/ui/strings';


export type MoveVerdict = 'correct' | 'wrong' | 'neutral';


export interface LastMoveMark {
  square: string;
  verdict: MoveVerdict;
}

const TONE: Record<MoveVerdict, { className: string; icon: typeof Check; title: string }> = {
  correct: {
    className: 'border-good bg-good p-1 text-on-good',
    icon: Check,
    title: STR.board.moveCorrect,
  },
  wrong: {
    className: 'border-miss-solid bg-miss-solid p-1 text-on-miss-solid',
    icon: X,
    title: STR.board.moveWrong,
  },
  neutral: {
    className: 'border-caution bg-caution p-1 text-on-caution',
    icon: Minus,
    title: STR.board.moveNeutral,
  },
};


export function moveVerdictBadge(verdict: MoveVerdict, square: string): PieceBadge {
  const tone = TONE[verdict];
  const Icon = tone.icon;

  return {
    square,
    title: tone.title,
    className: tone.className,
    
    
    
    
    marker: <Icon aria-hidden="true" className="size-5" />,
  };
}
