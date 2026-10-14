import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { BOARD_PRESETS, type BoardAppearance, type BoardPrefs } from '@/api/profile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { BoardLayout } from '@/features/board/components/board-layout';
import { BoardActionsRow } from '@/features/board/components/board-actions';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import { useBoardExtras } from '@/features/board/hooks/board-extras-store';
import { MOVE_NOTATIONS, type MoveNotation } from '@/features/board/utils/move-notation';
import { useBoardSoundSetting } from '@/features/board/hooks/sound-store';
import { ACCENTS, CELL_PALETTES, sameAppearance } from '@/features/board-prefs/utils/appearance';
import {
  AccentSwatches,
  PieceSetPicker,
  PieceSizeSlider,
  ShadowPicker,
} from '@/features/board-prefs/components/appearance-controls';
import { piecePreviewOf } from '@/features/board-prefs/utils/piece-sets';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs, type BoardSaveState } from '@/features/board-prefs/hooks/use-board-prefs';
import { ThemeSwitch } from '@/features/theme/components/theme-switch';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';




const PREVIEW_FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';


const REJECT_MOVE = () => false;


function SettingsHeader() {
  return <PageHeader title={STR.settings.title} description={STR.settings.lead} />;
}


function SettingCard({
  title,
  hint,
  
  marker,
  children,
}: {
  title: string;
  hint: string;
  marker?: string;
  children: ReactNode;
}) {
  return (
    <Card data-setting={marker}>
      <CardHeader>
        <CardTitle as="h2">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        
        <p className="mb-2 text-xs text-ink-2">{hint}</p>
        {children}
      </CardContent>
    </Card>
  );
}


function PresetPicker({
  active,
  onPick,
}: {
  active: BoardAppearance;
  onPick: (preset: BoardAppearance) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs text-ink-2">
        {STR.settings.paletteNow}:{' '}
        <span className="text-ink">{STR.settings.presets[active.themeId]}</span>
        {BOARD_PRESETS.some((preset) => sameAppearance(preset, active))
          ? null
          : ` · ${STR.settings.ownLook}`}
      </p>
      {BOARD_PRESETS.map((preset) => {
        
        
        const selected = sameAppearance(preset, active);
        const cells = CELL_PALETTES[preset.themeId];
        const accent = ACCENTS[preset.active];
        return (
          <button
            key={preset.themeId}
            type="button"
            aria-pressed={selected}
            onClick={() => onPick(preset)}
            className={cn(
              'flex items-center gap-2.5 rounded-md border bg-surface-2 px-2 py-1 text-left text-sm transition-colors',
              selected
                ? 'border-accent-edge text-ink'
                : 'border-border text-ink-2 hover:border-border-strong hover:text-ink',
            )}
          >
            
            <span className="grid h-5 w-8 shrink-0 grid-cols-2 overflow-hidden rounded-[4px] ring-1 ring-border-strong">
              <span style={{ backgroundColor: cells.light }} />
              <span style={{ backgroundColor: cells.dark }} />
            </span>
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: `rgb(${accent})` }}
            />
            {STR.settings.presets[preset.themeId]}
            
            {selected ? (
              <Check aria-hidden="true" className="ml-auto size-4 shrink-0 text-accent-text" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}


function ToggleCard({
  title,
  hint,
  checked,
  onChange,
}: {
  title: string;
  hint: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <label className="flex cursor-pointer items-start justify-between gap-3 select-none">
          <span className="text-xs text-ink-2">{hint}</span>
          <input
            type="checkbox"
            aria-label={title}
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
          />
        </label>
      </CardContent>
    </Card>
  );
}



function SettingsSaveStatus({ state }: { state: BoardSaveState }) {
  if (state === 'idle') return null;
  if (state === 'error') {
    return (
      <p role="alert" className="px-1 text-xs text-miss-text">
        {STR.settings.saveError}
      </p>
    );
  }
  return (
    <p role="status" className="px-1 text-xs text-ink-2">
      {state === 'saving' ? STR.settings.saving : STR.settings.saved}
    </p>
  );
}

function SettingsBody() {
  const { prefs, setPrefs, saveState } = useBoardPrefs();
  const sound = useBoardSoundSetting();
  const extras = useBoardExtras();
  const flip = useBoardFlip();
  const look = useBoardLook();
  
  const input = useBoardInput({ fen: PREVIEW_FEN, onMove: REJECT_MOVE });

  const patchAppearance = (patch: Partial<BoardAppearance>) =>
    setPrefs({ appearance: { ...prefs.appearance, ...patch } });

  
  
  const cells = CELL_PALETTES[prefs.appearance.themeId];

  const panel: ReactNode = (
    <>
      
      <p className="px-1 text-xs text-ink-2">{STR.settings.previewHint}</p>

      
      <SettingsSaveStatus state={saveState} />

      
      <SettingCard
        title={STR.settings.appThemeTitle}
        hint={STR.settings.appThemeHint}
        marker="app-theme"
      >
        <ThemeSwitch />
      </SettingCard>

      
      <SettingCard title={STR.settings.themeTitle} hint={STR.settings.themeHint}>
        <PresetPicker
          active={prefs.appearance}
          onPick={(preset) => setPrefs({ appearance: preset })}
        />
      </SettingCard>

      <SettingCard title={STR.settings.activeTitle} hint={STR.settings.activeHint}>
        <AccentSwatches
          label={STR.settings.activeTitle}
          role="active"
          cells={cells}
          active={prefs.appearance.active}
          onPick={(active) => patchAppearance({ active })}
        />
      </SettingCard>

      <SettingCard title={STR.settings.dotsTitle} hint={STR.settings.dotsHint}>
        <AccentSwatches
          label={STR.settings.dotsTitle}
          role="dot"
          cells={cells}
          active={prefs.appearance.dots}
          onPick={(dots) => patchAppearance({ dots })}
        />
      </SettingCard>

      <SettingCard title={STR.settings.shadowTitle} hint={STR.settings.shadowHint}>
        <ShadowPicker
          label={STR.settings.shadowTitle}
          pieces={piecePreviewOf(prefs.pieceSet)}
          active={prefs.appearance.shadow}
          onPick={(shadow) => patchAppearance({ shadow })}
        />
      </SettingCard>

      <SettingCard title={STR.settings.sizeTitle} hint={STR.settings.sizeHint}>
        <PieceSizeSlider
          value={prefs.appearance.size}
          onChange={(size) => patchAppearance({ size })}
        />
      </SettingCard>

      
      <SettingCard title={STR.settings.piecesTitle} hint={STR.settings.piecesHint}>
        <PieceSetPicker
          label={STR.settings.piecesTitle}
          cells={cells}
          active={prefs.pieceSet}
          onPick={(pieceSet) => setPrefs({ pieceSet })}
        />
      </SettingCard>

      <ToggleCard
        title={STR.settings.notationTitle}
        hint={STR.settings.notationText}
        checked={prefs.showNotation}
        onChange={(showNotation) => setPrefs({ showNotation })}
      />

      
      <ToggleCard
        title={STR.settings.soundTitle}
        hint={STR.settings.soundText}
        checked={sound.enabled}
        onChange={sound.setEnabled}
      />

      
      <ToggleCard
        title={STR.settings.arrowsTitle}
        hint={STR.settings.arrowsText}
        checked={extras.drawing}
        onChange={extras.setDrawing}
      />

      <ToggleCard
        title={STR.settings.annotationsTitle}
        hint={STR.settings.annotationsText}
        checked={extras.annotations}
        onChange={extras.setAnnotations}
      />

      
      <SettingCard title={STR.settings.moveNotationTitle} hint={STR.settings.moveNotationText}>
        <MoveNotationSwitch active={extras.notation} onPick={extras.setNotation} />
      </SettingCard>

      <p className="px-1 text-xs text-ink-2">{STR.settings.savedNote}</p>
    </>
  );

  return (
    <BoardLayout
      header={<SettingsHeader />}
      turn={null}
      flip={flip}
      board={
        <InteractiveBoard
          fen={PREVIEW_FEN}
          orientation={flip.flipped ? 'black' : 'white'}
          look={look}
          showNotation={prefs.showNotation}
          squareStyles={input.squareStyles}
          onSquareClick={input.selectSquare}
          onPieceDrop={input.makeDrop}
        />
      }
      panel={
        
        <>
          {panel}
          <BoardActionsRow />
        </>
      }
    />
  );
}


function MoveNotationSwitch({
  active,
  onPick,
}: {
  active: MoveNotation;
  onPick: (notation: MoveNotation) => void;
}) {
  const labels: Record<MoveNotation, string> = {
    short: STR.settings.moveNotationShort,
    long: STR.settings.moveNotationLong,
  };
  const samples: Record<MoveNotation, string> = { short: 'Nf3', long: 'Ng1-f3' };

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={STR.settings.moveNotationTitle}>
      {MOVE_NOTATIONS.map((value) => {
        const isActive = value === active;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onPick(value)}
            className={cn(
              
              'flex h-11 items-center gap-2 rounded-md border px-3 text-sm transition-colors',
              isActive
                ? 'border-accent bg-accent-soft text-ink'
                : 'border-border bg-surface-2 text-ink-2 hover:bg-surface-3',
            )}
          >
            <span className="font-mono">{samples[value]}</span>
            <span>{labels[value]}</span>
            {isActive ? <Check aria-hidden="true" className="size-3.5 text-accent" /> : null}
          </button>
        );
      })}
    </div>
  );
}


export function SettingsPage() {
  return <SettingsBody />;
}


export type { BoardPrefs };
