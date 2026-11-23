import { CaretDown, Copy } from '@phosphor-icons/react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip } from '@/components/ui/tooltip';
import { editorHref } from '@/features/editor/utils/editor-link';
import { cn } from '@/lib/cn';
import { newTabTarget } from '@/lib/display-mode';
import { STR } from '@/ui/strings';
import type { AnalysisPosition } from '@/features/analysis/hooks/use-analysis-position';




const LABEL_CLASS = 'font-mono text-[13px] font-medium tracking-[0.06em] text-ink-3 uppercase';

const FEN_FIELD_ID = 'analysis-fen-field';
const PGN_FIELD_ID = 'analysis-pgn-field';


function FieldCopy({ label, onCopy }: { label: string; onCopy: () => void }) {
  return (
    <Tooltip label={label} side="top">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={label}
        onClick={onCopy}
        className="absolute top-1 right-1 h-7 w-7 text-ink-3 hover:text-ink"
      >
        <Copy aria-hidden="true" className="size-3.5" />
      </Button>
    </Tooltip>
  );
}

export function PositionInput({
  position,
  fen,
}: {
  
  position: AnalysisPosition;
  
  fen: string;
}) {
  const { fenText, pgnText, error, notices, copiedNotice, isOpen } = position;

  return (
    <section className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-[var(--shadow-1)]">
      
      <h2 className="text-sm font-semibold text-ink">
        <button
          type="button"
          onClick={position.toggle}
          aria-expanded={isOpen}
          className="flex min-h-8 w-full items-center justify-between gap-2 text-left"
        >
          {STR.analysisBoard.positionTitle}
          <CaretDown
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
            <div className="relative">
              <Input
                id={FEN_FIELD_ID}
                value={fenText}
                onChange={(event) => position.setFenText(event.target.value)}
                
                
                onPaste={(event) => {
                  const text = event.clipboardData.getData('text');
                  if (!text.trim()) return;
                  event.preventDefault();
                  position.loadFen(text);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') position.loadFen();
                }}
                placeholder={STR.analysisBoard.fenPlaceholder}
                spellCheck={false}
                autoComplete="off"
                
                title={fenText}
                className="pr-9 font-mono text-xs"
              />
              <FieldCopy label={STR.analysisBoard.copyFen} onCopy={position.copyFen} />
            </div>
          </div>

          
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={PGN_FIELD_ID} className={LABEL_CLASS}>
              {STR.analysisBoard.fieldPgn}
            </Label>
            <div className="relative">
              <Textarea
                id={PGN_FIELD_ID}
                value={pgnText}
                onChange={(event) => position.setPgnText(event.target.value)}
                
                onPaste={(event) => {
                  const text = event.clipboardData.getData('text');
                  if (!text.trim()) return;
                  event.preventDefault();
                  position.loadPgn(text);
                }}
                
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                    event.preventDefault();
                    position.loadPgn();
                  }
                }}
                
                
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const file = event.dataTransfer.files[0];
                  if (file) position.loadPgnFile(file);
                }}
                rows={4}
                placeholder={STR.analysisBoard.pgnPlaceholder}
                spellCheck={false}
                className="pr-9 font-mono text-xs"
              />
              <FieldCopy label={STR.analysisBoard.copyPgn} onCopy={position.copyPgn} />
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
            <Button size="sm" variant="ghost" onClick={position.copyLink}>
              {STR.analysisBoard.copyLink}
            </Button>
            
            <a
              href={editorHref(fen)}
              
              target={newTabTarget()}
              rel={newTabTarget() ? 'noopener noreferrer' : undefined}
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
