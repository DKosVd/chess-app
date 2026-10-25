import { ArrowUUpRight, ArrowUUpLeft } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Segmented } from '@/components/ui/segmented';
import { Select, type SelectOption } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tooltip } from '@/components/ui/tooltip';
import { squareOf, type SetupSide } from '@/lib/board-setup';
import { STR } from '@/ui/strings';
import { AnalyzeAction } from './analyze-action';
import { CASTLING_ROWS, KEYBOARD_HINT_ID } from '@/features/editor/constants';
import type { BoardSetup } from '@/features/editor/hooks/use-board-setup';
import type { EditorAnalysis } from '@/features/editor/hooks/use-editor-screen';
import type { FenField } from '@/features/editor/hooks/use-fen-field';


const REASON_ID = 'editor-analyze-reason';


const FEN_FIELD_ID = 'editor-fen-field';


const FEN_SLOT_ID = 'editor-fen-slot';


const TURN_OPTIONS: readonly { value: SetupSide; label: string }[] = [
  { value: 'w', label: STR.editor.turnWhite },
  { value: 'b', label: STR.editor.turnBlack },
];


export function EditorPanel({
  analysis,
  orientation,
  setup,
  enPassantChoices,
  fenField,
  copiedNotice,
  error,
  onCopyFen,
  onCopyLink,
  onStart,
  onClear,
}: {
  
  analysis: EditorAnalysis;
  
  orientation: 'white' | 'black';
  
  setup: BoardSetup;
  
  enPassantChoices: SelectOption[];
  
  fenField: FenField;
  
  copiedNotice: string | null;
  
  error: string | null;
  onCopyFen: () => void;
  onCopyLink: () => void;
  onStart: () => void;
  onClear: () => void;
}) {
  return (
    
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2">
        <AnalyzeAction
          fen={setup.fen}
          allowed={analysis.ok}
          orientation={orientation}
          describedBy={REASON_ID}
        />
        {analysis.ok ? null : (
          
          <p id={REASON_ID} className="text-xs text-ink-2">
            {STR.editor.analyzeBlocked}: {analysis.reason} — {STR.editor.analyzeBlockedFix}.
          </p>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{STR.editor.positionTitle}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Segmented
            options={TURN_OPTIONS}
            value={setup.setup.turn}
            onChange={setup.setTurn}
            label={STR.editor.turnLabel}
            size="sm"
          />

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-ink">{STR.editor.castlingLabel}</p>
            
            <div className="flex flex-col gap-2">
              {CASTLING_ROWS.map(({ flag, label }) => (
                <label
                  key={flag}
                  className="flex items-center justify-between gap-2 text-sm text-ink-2"
                >
                  <span>{label}</span>
                  <Switch
                    aria-label={label}
                    checked={setup.setup.castling[flag]}
                    onCheckedChange={() => setup.toggleCastling(flag)}
                  />
                </label>
              ))}
            </div>
          </div>

          <Select
            label={STR.editor.enPassantLabel}
            value={setup.setup.enPassant ?? ''}
            onValueChange={(value) => setup.setEnPassant(squareOf(value))}
            options={enPassantChoices}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{STR.editor.linkTitle}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          
          <div className="flex items-center gap-2">
            <Label htmlFor={FEN_FIELD_ID} className="shrink-0">
              {STR.editor.fenLabel}
            </Label>
            <Input
              id={FEN_FIELD_ID}
              value={fenField.value}
              onChange={(event) => fenField.onValueChange(event.target.value)}
              onKeyDown={(event) => {
                
                
                
                if (event.key === 'Enter') {
                  event.preventDefault();
                  fenField.onApply();
                }
                if (event.key === 'Escape') {
                  event.stopPropagation();
                  fenField.onReset();
                }
              }}
              
              onBlur={fenField.onBlurOnly}
              
              title={fenField.value}
              spellCheck={false}
              autoComplete="off"
              aria-invalid={fenField.error !== null}
              aria-describedby={FEN_SLOT_ID}
              className="h-control-sm font-mono text-xs"
            />
          </div>

          
          {fenField.error ? (
            <p id={FEN_SLOT_ID} role="alert" className="text-xs text-miss-text">
              {fenField.error}
            </p>
          ) : error ? (
            <p id={FEN_SLOT_ID} role="alert" className="text-xs text-miss-text">
              {error}
            </p>
          ) : copiedNotice ? (
            <p id={FEN_SLOT_ID} role="status" className="text-xs text-ink-2">
              {copiedNotice}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onCopyFen}>
              {STR.editor.copyFen}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onCopyLink}>
              {STR.editor.copyLink}
            </Button>
          </div>
        </CardContent>
      </Card>

      
      <div className="flex flex-wrap gap-2">
        <Tooltip label={STR.editor.undoHint}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-keyshortcuts="Control+Z Meta+Z"
            disabled={!setup.canUndo}
            onClick={setup.undo}
          >
            <ArrowUUpLeft className="size-4" aria-hidden="true" />
            {STR.editor.undo}
          </Button>
        </Tooltip>
        <Tooltip label={STR.editor.redoHint}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z"
            disabled={!setup.canRedo}
            onClick={setup.redo}
          >
            <ArrowUUpRight className="size-4" aria-hidden="true" />
            {STR.editor.redo}
          </Button>
        </Tooltip>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onStart}>
          {STR.editor.startPosition}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          {STR.editor.clearBoard}
        </Button>
      </div>

      
      <p id={KEYBOARD_HINT_ID} className="sr-only">
        {STR.editor.keyboardHint}
      </p>
    </div>
  );
}
