import {
  TextAlignLeft,
  SealCheck,
  TextAa,
  Check,
  CircleDashed,
  Record as RecordIcon,
  GridNine,
  Highlighter,
  SquaresFour,
  Ruler,
  Stack,
  CircleHalfTilt,
  Table,
  SpeakerHigh,
  Shapes,
} from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useLocation } from 'wouter';
import { BOARD_PRESETS, type BoardAppearance, type BoardPrefs } from '@/api/profile';
import { PageHeader } from '@/components/ui/page-header';
import { Segmented } from '@/components/ui/segmented';
import { BoardLayout } from '@/features/board/components/board-layout';
import { BoardActionsRow } from '@/features/board/components/board-actions';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { TaskBack } from '@/features/task-actions/components/task-back';
import { ROUTES } from '@/routes';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import { useBoardExtras } from '@/features/board/hooks/board-extras-store';
import { MOVE_NOTATIONS, type MoveNotation } from '@/features/board/utils/move-notation';
import { MOVE_LIST_VIEWS, type MoveListView } from '@/features/board/utils/move-list-view';
import { useBoardSoundSetting } from '@/features/board/hooks/sound-store';
import { ACCENTS, CELL_PALETTES, sameAppearance } from '@/features/board-prefs/utils/appearance';
import {
  AccentSwatches,
  PieceSetPicker,
  PieceSizeSlider,
  ShadowPicker,
} from '@/features/board-prefs/components/appearance-controls';
import { SettingRow, SettingSection } from '@/features/board-prefs/components/setting-row';
import { piecePreviewOf } from '@/features/board-prefs/utils/piece-sets';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import type { ProfileSaveState } from '@/features/profile/hooks/use-profile-patch';
import { ThemeSwitch } from '@/features/theme/components/theme-switch';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';




const PREVIEW_FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';


const REJECT_MOVE = () => false;


function SettingsHeader() {
  return <PageHeader title={STR.settings.title} description={STR.settings.lead} />;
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
              
              
              'flex min-h-8 items-center gap-2.5 rounded-md border bg-surface-2 px-2 py-1 text-left text-sm transition-colors',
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


function SettingToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="hit-target flex cursor-pointer items-center">
      <input
        type="checkbox"
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-accent"
      />
    </label>
  );
}



function SettingsSaveStatus({ state }: { state: ProfileSaveState }) {
  if (state === 'idle') return null;
  if (state === 'error') {
    return (
      <p role="alert" className="px-1 text-xs text-miss-text">
        {STR.common.saveError}
      </p>
    );
  }
  return (
    <p role="status" className="px-1 text-xs text-ink-2">
      {state === 'saving' ? STR.common.saving : STR.common.saved}
    </p>
  );
}

function SettingsBody() {
  const [, navigate] = useLocation();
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
      
      <SettingsSaveStatus state={saveState} />

      
      <SettingSection title={STR.settings.sections.board}>
        
        <SettingRow
          icon={<SquaresFour />}
          title={STR.settings.themeTitle}
          hint={STR.settings.themeHint}
          layout="stacked"
        >
          <PresetPicker
            active={prefs.appearance}
            onPick={(preset) => setPrefs({ appearance: preset })}
          />
        </SettingRow>

        <SettingRow
          icon={<RecordIcon />}
          title={STR.settings.activeTitle}
          hint={STR.settings.activeHint}
          layout="stacked"
        >
          <AccentSwatches
            label={STR.settings.activeTitle}
            role="active"
            cells={cells}
            active={prefs.appearance.active}
            onPick={(active) => patchAppearance({ active })}
          />
        </SettingRow>

        <SettingRow
          icon={<CircleDashed />}
          title={STR.settings.dotsTitle}
          hint={STR.settings.dotsHint}
          layout="stacked"
        >
          <AccentSwatches
            label={STR.settings.dotsTitle}
            role="dot"
            cells={cells}
            active={prefs.appearance.dots}
            onPick={(dots) => patchAppearance({ dots })}
          />
        </SettingRow>

        <SettingRow
          icon={<Stack />}
          title={STR.settings.shadowTitle}
          hint={STR.settings.shadowHint}
          layout="stacked"
        >
          <ShadowPicker
            label={STR.settings.shadowTitle}
            pieces={piecePreviewOf(prefs.pieceSet)}
            active={prefs.appearance.shadow}
            onPick={(shadow) => patchAppearance({ shadow })}
          />
        </SettingRow>

        <SettingRow
          icon={<Ruler />}
          title={STR.settings.sizeTitle}
          hint={STR.settings.sizeHint}
          layout="stacked"
        >
          <PieceSizeSlider
            value={prefs.appearance.size}
            onChange={(size) => patchAppearance({ size })}
          />
        </SettingRow>

        
        <SettingRow
          icon={<Shapes />}
          title={STR.settings.pieceSetTitle}
          hint={STR.settings.pieceSetHint}
          layout="stacked"
        >
          <PieceSetPicker
            label={STR.settings.pieceSetTitle}
            active={prefs.pieceSet}
            onPick={(pieceSet) => setPrefs({ pieceSet })}
          />
        </SettingRow>

        <SettingRow
          icon={<GridNine />}
          title={STR.settings.notationTitle}
          hint={STR.settings.notationText}
        >
          <SettingToggle
            label={STR.settings.notationTitle}
            checked={prefs.showNotation}
            onChange={(showNotation) => setPrefs({ showNotation })}
          />
        </SettingRow>
      </SettingSection>

      
      <SettingSection title={STR.settings.sections.moves}>
        <SettingRow
          icon={<SealCheck />}
          title={STR.settings.annotationsTitle}
          hint={STR.settings.annotationsText}
        >
          <SettingToggle
            label={STR.settings.annotationsTitle}
            checked={extras.annotations}
            onChange={extras.setAnnotations}
          />
        </SettingRow>

        
        <SettingRow
          icon={<Table />}
          title={STR.settings.listViewTitle}
          hint={STR.settings.listViewText}
          layout="stacked"
        >
          <Segmented
            label={STR.settings.listViewTitle}
            value={extras.listView}
            onChange={extras.setListView}
            options={MOVE_LIST_VIEW_OPTIONS}
          />
        </SettingRow>

        
        <SettingRow
          icon={<TextAa />}
          title={STR.settings.moveNotationTitle}
          hint={STR.settings.moveNotationText}
          layout="stacked"
        >
          <MoveNotationSwitch active={extras.notation} onPick={extras.setNotation} />
        </SettingRow>
      </SettingSection>

      
      <SettingSection title={STR.settings.sections.device}>
        <SettingRow
          icon={<CircleHalfTilt />}
          title={STR.settings.appThemeTitle}
          hint={STR.settings.appThemeHint}
          marker="app-theme"
        >
          <ThemeSwitch />
        </SettingRow>

        <SettingRow
          icon={<SpeakerHigh />}
          title={STR.settings.soundTitle}
          hint={STR.settings.soundText}
        >
          <SettingToggle
            label={STR.settings.soundTitle}
            checked={sound.enabled}
            onChange={sound.setEnabled}
          />
        </SettingRow>

        
        <SettingRow
          icon={<Highlighter />}
          title={STR.settings.arrowsTitle}
          hint={STR.settings.arrowsText}
        >
          <SettingToggle
            label={STR.settings.arrowsTitle}
            checked={extras.drawing}
            onChange={extras.setDrawing}
          />
        </SettingRow>
      </SettingSection>
    </>
  );

  return (
    <BoardLayout
      
      back={<TaskBack exit={{ label: STR.common.backHome, onExit: () => navigate(ROUTES.home) }} />}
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


const MOVE_LIST_VIEW_OPTIONS = MOVE_LIST_VIEWS.map((value) => ({
  value,
  label: value === 'table' ? STR.gameHistory.viewTable : STR.gameHistory.viewInline,
  icon: value === 'table' ? <Table /> : <TextAlignLeft />,
})) satisfies readonly { value: MoveListView; label: string; icon: ReactNode }[];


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
