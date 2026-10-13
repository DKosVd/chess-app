import type { AccentId, PieceSetId, ShadowId } from '@/api/profile';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  ACCENT_ORDER,
  PIECE_SHADOWS,
  PIECE_SIZE_MAX,
  PIECE_SIZE_MIN,
  PIECE_SIZE_STEP,
  SHADOW_ORDER,
  activeFillOf,
  dotFillOf,
} from '@/features/board-prefs/utils/appearance';
import { PIECE_SET_ORDER, piecePreviewOf } from '@/features/board-prefs/utils/piece-sets';




export interface PreviewCells {
  light: string;
  dark: string;
}


function optionClass(selected: boolean, extra = ''): string {
  return cn(
    'relative cursor-pointer rounded-md border transition-colors',
    extra,
    selected
      ? 
        
        'border-accent-text ring-2 ring-accent-text'
      : 'border-border-strong hover:border-ink-3 hover:bg-surface-2',
  );
}


export function AccentSwatches({
  label,
  role,
  cells,
  active,
  onPick,
}: {
  
  label: string;
  role: 'active' | 'dot';
  cells: PreviewCells;
  active: AccentId;
  onPick: (accent: AccentId) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {ACCENT_ORDER.map((accent) => {
        const selected = accent === active;
        const fill = role === 'active' ? activeFillOf(accent) : dotFillOf(accent);
        return (
          <button
            key={accent}
            type="button"
            aria-pressed={selected}
            aria-label={`${label}: ${STR.settings.accents[accent]}`}
            onClick={() => onPick(accent)}
            className={optionClass(selected, 'size-9')}
          >
            <span
              aria-hidden="true"
              className="absolute inset-[3px] grid place-items-center overflow-hidden rounded-[4px]"
              style={{ backgroundColor: cells.dark }}
            >
              {role === 'active' ? (
                <span className="absolute inset-0" style={{ backgroundColor: fill }} />
              ) : (
                <span className="size-2.5 rounded-full" style={{ backgroundColor: fill }} />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}


export function PieceSizeSlider({
  value,
  onChange,
}: {
  
  value: number;
  onChange: (size: number) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <Slider
        value={[value]}
        min={PIECE_SIZE_MIN}
        max={PIECE_SIZE_MAX}
        step={PIECE_SIZE_STEP}
        aria-label={STR.settings.sizeTitle}
        aria-valuetext={`${value}%`}
        onValueChange={([next]) => onChange(next)}
        className="max-w-64"
      />
      <output aria-hidden="true" className="text-[13px] tabular-nums text-ink-2">
        {value}%
      </output>
    </div>
  );
}


export function PieceSetPicker({
  label,
  cells,
  active,
  onPick,
}: {
  label: string;
  cells: PreviewCells;
  active: PieceSetId;
  onPick: (setId: PieceSetId) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-1.5"
    >
      {PIECE_SET_ORDER.map((setId) => {
        const selected = setId === active;
        const pieces = piecePreviewOf(setId);
        return (
          <button
            key={setId}
            type="button"
            aria-pressed={selected}
            aria-label={`${label}: ${STR.settings.pieces[setId]}`}
            onClick={() => onPick(setId)}
            className={optionClass(selected, 'flex flex-col items-center gap-1 px-2 py-2')}
          >
            
            <span
              aria-hidden="true"
              className="flex h-14 w-full items-center justify-center gap-1 overflow-hidden rounded-[5px]"
              style={{ backgroundColor: cells.dark }}
            >
              <span className="size-10">{pieces.wN?.({})}</span>
              <span className="size-10">{pieces.bN?.({})}</span>
            </span>
            <span className={cn('text-center text-[13px]', selected ? 'text-ink' : 'text-ink-2')}>
              {STR.settings.pieces[setId]}
            </span>
          </button>
        );
      })}
    </div>
  );
}


export function ShadowPicker({
  label,
  pieces,
  active,
  onPick,
}: {
  label: string;
  
  pieces: ReturnType<typeof piecePreviewOf>;
  active: ShadowId;
  onPick: (shadow: ShadowId) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {SHADOW_ORDER.map((shadow) => {
        const selected = shadow === active;
        return (
          <button
            key={shadow}
            type="button"
            aria-pressed={selected}
            aria-label={`${label}: ${STR.settings.shadows[shadow]}`}
            onClick={() => onPick(shadow)}
            className={optionClass(selected, 'flex items-center gap-2 px-2 py-1.5')}
          >
            <span
              aria-hidden="true"
              className="size-7 shrink-0"
              style={{ filter: PIECE_SHADOWS[shadow] }}
            >
              {pieces.wN?.({})}
            </span>
            <span className={cn('text-[13px]', selected ? 'text-ink' : 'text-ink-2')}>
              {STR.settings.shadows[shadow]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
