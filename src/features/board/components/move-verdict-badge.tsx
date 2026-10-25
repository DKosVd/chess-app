import { Check, Minus, X } from 'lucide-react';
import type { PieceBadge } from './interactive-board';
import { STR } from '@/ui/strings';


export type MoveVerdict = 'correct' | 'wrong' | 'neutral';

const TONE: Record<MoveVerdict, { className: string; icon: typeof Check; title: string }> = {
  correct: {
    className: 'border-good bg-good text-on-good',
    icon: Check,
    title: STR.board.moveCorrect,
  },
  wrong: {
    className: 'border-miss-solid bg-miss-solid text-on-miss-solid',
    icon: X,
    title: STR.board.moveWrong,
  },
  neutral: {
    className: 'border-caution bg-caution text-on-caution',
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
    marker: <Icon aria-hidden="true" className="size-3" />,
  };
}
