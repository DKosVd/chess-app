import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { AnalysisPosition, PositionTab } from './use-analysis-position';




const TABS: readonly { id: PositionTab; label: string }[] = [
  { id: 'fen', label: STR.analysisBoard.tabFen },
  { id: 'pgn', label: STR.analysisBoard.tabPgn },
];

const FIELD_ID = 'analysis-position-field';

export function PositionInput({ position }: { position: AnalysisPosition }) {
  const { tab, text, error, notices, copiedNotice, isOpen } = position;

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-card">
      <button
        type="button"
        onClick={position.toggle}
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
        <div className="flex flex-col gap-2.5">
          <div role="group" aria-label={STR.analysisBoard.positionTitle} className="flex gap-1.5">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={tab === item.id}
                onClick={() => position.selectTab(item.id)}
                className={cn(
                  'rounded-md border px-2.5 py-1 font-mono text-xs tracking-wide transition-colors',
                  tab === item.id
                    ? 'border-primary bg-primary text-ink-on-primary'
                    : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          
          <Label htmlFor={FIELD_ID} className="sr-only">
            {tab === 'fen' ? STR.analysisBoard.tabFen : STR.analysisBoard.tabPgn}
          </Label>

          {tab === 'fen' ? (
            <Input
              id={FIELD_ID}
              value={text}
              onChange={(event) => position.setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') position.load();
              }}
              placeholder={STR.analysisBoard.fenPlaceholder}
              spellCheck={false}
              autoComplete="off"
              
              title={text}
              className="font-mono text-xs"
            />
          ) : (
            <Textarea
              id={FIELD_ID}
              value={text}
              onChange={(event) => position.setText(event.target.value)}
              rows={5}
              placeholder={STR.analysisBoard.pgnPlaceholder}
              spellCheck={false}
              className="font-mono text-xs"
            />
          )}

          {error ? (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          ) : null}

          {notices.map((notice) => (
            <p key={notice} className="text-xs text-warning">
              {notice}
            </p>
          ))}

          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={position.load}>
              {STR.analysisBoard.load}
            </Button>
            <Button size="sm" variant="outline" onClick={position.loadStart}>
              {STR.analysisBoard.startPosition}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" onClick={position.copyFen}>
              {STR.analysisBoard.copyFen}
            </Button>
            <Button size="sm" variant="ghost" onClick={position.copyPgn}>
              {STR.analysisBoard.copyPgn}
            </Button>
            <Button size="sm" variant="ghost" onClick={position.copyLink}>
              {STR.analysisBoard.copyLink}
            </Button>
          </div>

          
          {copiedNotice === null ? null : (
            <p role="status" className="text-xs text-success">
              {copiedNotice}
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}
