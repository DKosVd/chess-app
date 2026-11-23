import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { TOAST_DURATION_MS } from '@/features/gamification/constants';
import { STR } from '@/ui/strings';
import { useGamificationToastStore } from '@/features/gamification/hooks/toast-store';


export function GamificationToaster() {
  const toasts = useGamificationToastStore((state) => state.toasts);
  const dismiss = useGamificationToastStore((state) => state.dismiss);
  const [paused, setPaused] = useState(false);
  const toast = toasts[0];
  const timeout = useRef<number | null>(null);

  useEffect(() => {
    if (!toast || paused) return;
    timeout.current = window.setTimeout(() => dismiss(toast.id), TOAST_DURATION_MS);
    return () => {
      if (timeout.current !== null) window.clearTimeout(timeout.current);
    };
  }, [toast, paused, dismiss]);

  if (!toast) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-20 z-50 flex justify-end sm:inset-x-auto sm:right-5 sm:bottom-5"
    >
      <div
        role="status"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className={cn(
          'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border border-border bg-surface p-3 shadow-[var(--shadow-2)]',
          'animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'mt-0.5 size-2.5 shrink-0 rounded-full',
            toast.kind === 'level' && 'bg-accent',
            toast.kind === 'achievement' && 'bg-gold',
            toast.kind === 'purchase' && 'bg-good',
          )}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{toast.title}</p>
          {toast.description ? (
            <p className="truncate text-[14px] text-ink-2">{toast.description}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => dismiss(toast.id)}
          aria-label={STR.gamification.toast.close}
          className="grid size-7 shrink-0 place-items-center rounded-md text-ink-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
        >
          ×
        </button>
      </div>
    </div>
  );
}
