import { Check } from '@phosphor-icons/react';
import { BOARD_PRESETS, type BoardAppearance } from '@/api/profile';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { ACCENTS, CELL_PALETTES, sameAppearance } from '@/features/board-prefs/utils/appearance';


export function BoardPresetPicker({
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
