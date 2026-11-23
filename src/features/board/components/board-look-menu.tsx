import { Palette } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { STR } from '@/ui/strings';
import { PieceSetPicker } from '@/features/board-prefs/components/appearance-controls';
import { BoardPresetPicker } from '@/features/board-prefs/components/preset-picker';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';


export function BoardLookMenu() {
  const { prefs, setPrefs } = useBoardPrefs();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 shrink-0 text-ink-2 [&_svg]:size-6"
          aria-label={STR.board.appearance}
          title={STR.board.appearance}
        >
          <Palette aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        collisionPadding={12}
        className="flex max-h-[min(70dvh,var(--radix-popover-content-available-height))] w-[min(18rem,calc(100vw-1.5rem))] flex-col gap-4 overflow-y-auto"
      >
        <p className="text-sm font-medium text-ink">{STR.board.appearance}</p>

        <section className="flex flex-col gap-1.5" aria-label={STR.settings.themeTitle}>
          <h3 className="text-[14px] font-semibold tracking-wide text-ink-3 uppercase">
            {STR.settings.themeTitle}
          </h3>
          <BoardPresetPicker
            active={prefs.appearance}
            onPick={(appearance) => setPrefs({ appearance })}
          />
        </section>

        <section className="flex flex-col gap-1.5" aria-label={STR.settings.pieceSetTitle}>
          <h3 className="text-[14px] font-semibold tracking-wide text-ink-3 uppercase">
            {STR.settings.pieceSetTitle}
          </h3>
          <PieceSetPicker
            label={STR.settings.pieceSetTitle}
            active={prefs.pieceSet}
            onPick={(pieceSet) => setPrefs({ pieceSet })}
          />
        </section>
      </PopoverContent>
    </Popover>
  );
}
