import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';




const LABEL_CLASS = 'font-mono text-[11px] font-medium tracking-[0.06em] text-ink-3 uppercase';

const FIELD_ID = 'game-review-pgn';

export function PartyBlock({
  value,
  error,
  open,
  onToggle,
  onChange,
  onAnalyze,
}: {
  value: string;
  error: string | null;
  open: boolean;
  onToggle: () => void;
  onChange: (value: string) => void;
  
  onAnalyze: () => void;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex items-center justify-between gap-2 text-left"
      >
        <span className="text-sm font-semibold text-ink">{STR.gameReview.partyTitle}</span>
        <ChevronDown
          aria-hidden
          className={cn('size-4 shrink-0 text-ink-2 transition-transform', open && 'rotate-180')}
        />
      </button>

      {open ? (
        <form
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            onAnalyze();
          }}
        >
          <Label htmlFor={FIELD_ID} className={LABEL_CLASS}>
            {STR.gameReview.pgnLabel}
          </Label>
          <Textarea
            id={FIELD_ID}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={5}
            placeholder={STR.gameReview.pgnPlaceholder}
            spellCheck={false}
            className="font-mono text-xs"
          />
          
          <Button type="submit" size="sm" className="self-start">
            {STR.gameReview.partyAnalyze}
          </Button>
          {error ? (
            <p role="alert" className="text-xs text-miss-text">
              {error}
            </p>
          ) : null}
        </form>
      ) : null}
    </section>
  );
}
