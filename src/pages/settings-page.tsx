import type { ReactNode } from 'react';
import { BOARD_PRESETS, type BoardAppearance, type BoardPrefs } from '@/api/profile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { BoardLayout } from '@/features/board/board-layout';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { useBoardFlip } from '@/features/board/use-board-flip';
import { useBoardInput } from '@/features/board/use-board-input';
import { useBoardSoundSetting } from '@/features/board/sound-store';
import {
  ACCENTS,
  ACCENT_ORDER,
  CELL_ORDER,
  CELL_PALETTES,
  PIECE_SIZES,
  SHADOW_ORDER,
  SIZE_ORDER,
  sameAppearance,
} from '@/features/board-prefs/appearance';
import { useBoardLook } from '@/features/board-prefs/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { PIECE_SET_ORDER } from '@/features/board-prefs/piece-sets';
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
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-2 text-xs text-ink-3">{hint}</p>
        {children}
      </CardContent>
    </Card>
  );
}


function OptionRow<T extends string>({
  label,
  options,
  active,
  labelOf,
  onPick,
}: {
  label: string;
  options: readonly T[];
  active: T;
  labelOf: (option: T) => string;
  onPick: (option: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const selected = option === active;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            aria-label={`${label}: ${labelOf(option)}`}
            onClick={() => onPick(option)}
            className={cn(
              'rounded-md border px-2 py-1 text-[13px] transition-colors',
              selected
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border-strong bg-surface-3 text-ink-2 hover:text-ink',
            )}
          >
            {labelOf(option)}
          </button>
        );
      })}
    </div>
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
                ? 'border-accent/60 text-ink'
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
        <CardTitle>{title}</CardTitle>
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


function SettingsBody() {
  const { prefs, setPrefs } = useBoardPrefs();
  const sound = useBoardSoundSetting();
  const flip = useBoardFlip();
  const look = useBoardLook();
  
  const input = useBoardInput({ fen: PREVIEW_FEN, onMove: REJECT_MOVE });

  const patchAppearance = (patch: Partial<BoardAppearance>) =>
    setPrefs({ appearance: { ...prefs.appearance, ...patch } });

  const panel: ReactNode = (
    <>
      
      <p className="px-1 text-xs text-ink-3">{STR.settings.previewHint}</p>

      <SettingCard title={STR.settings.themeTitle} hint={STR.settings.themeHint}>
        <PresetPicker
          active={prefs.appearance}
          onPick={(preset) => setPrefs({ appearance: preset })}
        />
      </SettingCard>

      <SettingCard title={STR.settings.cellsTitle} hint={STR.settings.cellsHint}>
        <OptionRow
          label={STR.settings.cellsTitle}
          options={CELL_ORDER}
          active={prefs.appearance.themeId}
          labelOf={(id) => STR.settings.presets[id]}
          onPick={(id) => patchAppearance({ themeId: id })}
        />
      </SettingCard>

      <SettingCard title={STR.settings.activeTitle} hint={STR.settings.activeHint}>
        <OptionRow
          label={STR.settings.activeTitle}
          options={ACCENT_ORDER}
          active={prefs.appearance.active}
          labelOf={(id) => STR.settings.accents[id]}
          onPick={(id) => patchAppearance({ active: id })}
        />
      </SettingCard>

      <SettingCard title={STR.settings.dotsTitle} hint={STR.settings.dotsHint}>
        <OptionRow
          label={STR.settings.dotsTitle}
          options={ACCENT_ORDER}
          active={prefs.appearance.dots}
          labelOf={(id) => STR.settings.accents[id]}
          onPick={(id) => patchAppearance({ dots: id })}
        />
      </SettingCard>

      <SettingCard title={STR.settings.shadowTitle} hint={STR.settings.shadowHint}>
        <OptionRow
          label={STR.settings.shadowTitle}
          options={SHADOW_ORDER}
          active={prefs.appearance.shadow}
          labelOf={(id) => STR.settings.shadows[id]}
          onPick={(id) => patchAppearance({ shadow: id })}
        />
      </SettingCard>

      <SettingCard title={STR.settings.sizeTitle} hint={STR.settings.sizeHint}>
        <OptionRow
          label={STR.settings.sizeTitle}
          options={SIZE_ORDER}
          active={prefs.appearance.size}
          labelOf={(id) => `${STR.settings.sizes[id]} · ${Math.round(PIECE_SIZES[id] * 100)}%`}
          onPick={(id) => patchAppearance({ size: id })}
        />
      </SettingCard>

      
      <SettingCard title={STR.settings.piecesTitle} hint={STR.settings.piecesHint}>
        <OptionRow
          label={STR.settings.piecesTitle}
          options={PIECE_SET_ORDER}
          active={prefs.pieceSet}
          labelOf={(id) => STR.settings.pieces[id]}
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

      <p className="px-1 text-xs text-ink-3">{STR.settings.savedNote}</p>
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
      panel={panel}
    />
  );
}


export function SettingsPage() {
  return <SettingsBody />;
}


export type { BoardPrefs };
