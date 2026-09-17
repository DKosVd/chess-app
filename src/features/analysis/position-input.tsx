import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { AnalysisPosition } from './use-analysis-position';




const LABEL_CLASS = 'font-mono text-[11px] font-medium tracking-[0.06em] text-ink-3 uppercase';

const FEN_FIELD_ID = 'analysis-fen-field';
const PGN_FIELD_ID = 'analysis-pgn-field';

export function PositionInput({ position }: { position: AnalysisPosition }) {
  const { fenText, pgnText, error, notices, copiedNotice, isOpen } = position;

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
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
        <div className="flex flex-col gap-3">
          
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={FEN_FIELD_ID} className={LABEL_CLASS}>
              {STR.analysisBoard.fieldFen}
            </Label>
            <Input
              id={FEN_FIELD_ID}
              value={fenText}
              onChange={(event) => position.setFenText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') position.loadFen();
              }}
              placeholder={STR.analysisBoard.fenPlaceholder}
              spellCheck={false}
              autoComplete="off"
              
              title={fenText}
              className="font-mono text-xs"
            />
            <Button
              size="sm"
              variant="outline"
              className="self-start"
              aria-label={STR.analysisBoard.loadFen}
              onClick={position.loadFen}
            >
              {STR.analysisBoard.load}
            </Button>
          </div>

          
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={PGN_FIELD_ID} className={LABEL_CLASS}>
              {STR.analysisBoard.fieldPgn}
            </Label>
            <Textarea
              id={PGN_FIELD_ID}
              value={pgnText}
              onChange={(event) => position.setPgnText(event.target.value)}
              rows={4}
              placeholder={STR.analysisBoard.pgnPlaceholder}
              spellCheck={false}
              className="font-mono text-xs"
            />
            <Button
              size="sm"
              variant="outline"
              className="self-start"
              aria-label={STR.analysisBoard.loadPgn}
              onClick={position.loadPgn}
            >
              {STR.analysisBoard.load}
            </Button>
          </div>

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

          
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <Button size="sm" variant="outline" onClick={position.loadStart}>
              {STR.analysisBoard.startPosition}
            </Button>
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
