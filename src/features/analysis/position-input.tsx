import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export interface PositionInputProps {
  text: string;
  error: string | null;
  copied: boolean;
  isOpen: boolean;
  onTextChange: (value: string) => void;
  onToggle: () => void;
  onLoad: () => void;
  onLoadStart: () => void;
  onCopyFen: () => void;
}

const FEN_FIELD_ID = 'analysis-fen';

export function PositionInput({
  text,
  error,
  copied,
  isOpen,
  onTextChange,
  onToggle,
  onLoad,
  onLoadStart,
  onCopyFen,
}: PositionInputProps) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-card">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex items-center justify-between gap-2 text-left"
      >
        <span className="text-sm font-semibold text-ink">{STR.analysisBoard.positionTitle}</span>
        <ChevronDown
          aria-hidden
          className={cn(
            'size-4 shrink-0 text-ink-muted transition-transform',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen ? (
        <div className="flex flex-col gap-2">
          <Label
            htmlFor={FEN_FIELD_ID}
            className="font-mono text-[10px] tracking-[0.08em] text-ink-faint uppercase"
          >
            {STR.analysisBoard.fenLabel}
          </Label>
          <Input
            id={FEN_FIELD_ID}
            value={text}
            onChange={(event) => onTextChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onLoad();
            }}
            placeholder={STR.analysisBoard.fenPlaceholder}
            spellCheck={false}
            autoComplete="off"
            className="font-mono text-xs"
          />

          {error ? (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={onLoad}>
              {STR.analysisBoard.load}
            </Button>
            <Button size="sm" variant="outline" onClick={onLoadStart}>
              {STR.analysisBoard.startPosition}
            </Button>
            <Button size="sm" variant="ghost" onClick={onCopyFen}>
              {copied ? STR.analysisBoard.copied : STR.analysisBoard.copyFen}
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
