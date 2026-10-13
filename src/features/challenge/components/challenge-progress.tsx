import { Check, Minus, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  progressItemLabel,
  type ChallengeProgressItem,
  type ChallengeProgressState,
} from '@/features/challenge/constants';


const ITEM_CLASS: Record<ChallengeProgressState, string> = {
  correct: 'size-5 rounded-full border border-transparent bg-good text-on-good',
  wrong: 'size-5 rounded-full border border-transparent bg-miss text-on-miss',
  
  skipped: 'size-5 rounded-full border border-border-strong bg-surface-3 text-ink-2',
  current: 'size-5 rounded-full border border-accent bg-accent-soft text-accent-text',
  pending: 'size-1.5 rounded-full border border-transparent bg-border-strong',
};


export function ChallengeProgress({ items }: { items: readonly ChallengeProgressItem[] }) {
  return (
    <ol aria-label={STR.challenge.progressLabel} className="flex flex-wrap items-center gap-1">
      {items.map((item) => (
        <li
          key={item.number}
          className={cn('flex items-center justify-center', ITEM_CLASS[item.state])}
        >
          <span className="sr-only">{progressItemLabel(item.number, item.state)}</span>
          {item.state === 'correct' ? (
            <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
          ) : null}
          {item.state === 'wrong' ? (
            <X aria-hidden="true" className="size-3.5" strokeWidth={3} />
          ) : null}
          {item.state === 'skipped' ? (
            <Minus aria-hidden="true" className="size-3.5" strokeWidth={3} />
          ) : null}
        </li>
      ))}
    </ol>
  );
}
