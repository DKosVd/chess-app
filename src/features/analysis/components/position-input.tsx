import { ChevronDown } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { editorHref } from '@/features/editor/utils/editor-link';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { AnalysisPosition } from '@/features/analysis/hooks/use-analysis-position';




const LABEL_CLASS = 'font-mono text-[11px] font-medium tracking-[0.06em] text-ink-3 uppercase';

const FEN_FIELD_ID = 'analysis-fen-field';
const PGN_FIELD_ID = 'analysis-pgn-field';

export function PositionInput({
  position,
  fen,
}: {
  
  position: AnalysisPosition;
  
  fen: string;
}) {
  const { fenText, pgnText, error, notices, copiedNotice, isOpen } = position;

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      
      <h2 className="text-sm font-semibold text-ink">
        <button
          type="button"
          onClick={position.toggle}
          aria-expanded={isOpen}
          className="flex min-h-8 w-full items-center justify-between gap-2 text-left"
        >
          {STR.analysisBoard.positionTitle}
          <ChevronDown
            aria-hidden
            className={cn(
              'size-4 shrink-0 text-ink-2 transition-transform',
              isOpen && 'rotate-180',
            )}
          />
        </button>
      </h2>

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
              {STR.analysisBoard.loadFen}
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
              
              
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const file = event.dataTransfer.files[0];
                if (file) position.loadPgnFile(file);
              }}
              rows={4}
              placeholder={STR.analysisBoard.pgnPlaceholder}
              spellCheck={false}
              className="font-mono text-xs"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="self-start"
                aria-label={STR.analysisBoard.loadPgn}
                onClick={position.loadPgn}
              >
                {STR.analysisBoard.loadPgn}
              </Button>
              
              <label
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                  'cursor-pointer self-start text-xs',
                )}
                title={STR.analysisBoard.importPgnHint}
              >
                {STR.analysisBoard.importPgn}
                <input
                  type="file"
                  accept=".pgn,application/x-chess-pgn,text/plain"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    
                    
                    event.target.value = '';
                    if (file) position.loadPgnFile(file);
                  }}
                />
              </label>
            </div>
          </div>

          {error ? (
            <p role="alert" className="text-xs text-miss-text">
              {error}
            </p>
          ) : null}

          {notices.map((notice) => (
            <p key={notice} className="text-xs text-hint-text">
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
            
            <a
              href={editorHref(fen)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              {STR.analysisBoard.openInEditor}
            </a>
          </div>

          
          {copiedNotice === null ? null : (
            <p role="status" className="text-xs text-good-text">
              {copiedNotice}
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}
