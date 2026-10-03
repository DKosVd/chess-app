import { Redo2, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { enPassantOptions, squareOf, type SetupSide } from '@/lib/board-setup';
import { STR } from '@/ui/strings';
import { AnalyzeAction } from './analyze-action';
import { CASTLING_ROWS, KEYBOARD_HINT_ID } from './constants';
import type { BoardSetup } from './use-board-setup';
import type { EditorAnalysis } from './use-editor-screen';


const REASON_ID = 'editor-analyze-reason';


const TURN_OPTIONS: readonly { value: SetupSide; label: string }[] = [
  { value: 'w', label: STR.editor.turnWhite },
  { value: 'b', label: STR.editor.turnBlack },
];


export function EditorPanel({
  fen,
  analysis,
  setup,
  copiedNotice,
  error,
  onCopyFen,
  onCopyLink,
  onStart,
  onClear,
}: {
  
  fen: string;
  
  analysis: EditorAnalysis;
  
  setup: BoardSetup;
  
  copiedNotice: string | null;
  
  error: string | null;
  onCopyFen: () => void;
  onCopyLink: () => void;
  onStart: () => void;
  onClear: () => void;
}) {
  
  
  const enPassantOptionsList = [
    { value: '', label: STR.editor.enPassantNone },
    ...enPassantOptions(setup.setup.turn).map((square) => ({ value: square, label: square })),
  ];

  return (
    <>
      <div className="flex flex-col gap-2">
        <AnalyzeAction fen={fen} allowed={analysis.ok} describedBy={REASON_ID} />
        {analysis.ok ? null : (
          <p id={REASON_ID} className="text-xs text-ink-3">
            {STR.editor.analyzeBlocked}: {analysis.reason}
          </p>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{STR.editor.positionTitle}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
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
            options={enPassantOptionsList}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{STR.editor.linkTitle}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          
          <p className="break-all font-mono text-xs text-ink-2">{fen}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onCopyFen}>
              {STR.editor.copyFen}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onCopyLink}>
              {STR.editor.copyLink}
            </Button>
          </div>
          {copiedNotice ? (
            <p role="status" className="text-xs text-ink-2">
              {copiedNotice}
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="text-xs text-miss-text">
              {error}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!setup.canUndo}
          onClick={setup.undo}
        >
          <Undo2 className="size-4" aria-hidden="true" />
          {STR.editor.undo}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!setup.canRedo}
          onClick={setup.redo}
        >
          <Redo2 className="size-4" aria-hidden="true" />
          {STR.editor.redo}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onStart}>
          {STR.editor.startPosition}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          {STR.editor.clearBoard}
        </Button>
      </div>

      
      <p id={KEYBOARD_HINT_ID} className="text-xs text-ink-3">
        {STR.editor.keyboardHint}
      </p>
    </>
  );
}
