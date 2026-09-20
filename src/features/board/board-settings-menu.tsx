import { Check, FlipVertical2, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { useBoardSettingsMenu } from './use-board-settings-menu';


export function BoardSettingsMenu() {
  const { open, setOpen, flipped, canSave, flip } = useBoardSettingsMenu();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 text-ink-2"
          aria-label={STR.board.settingsMenu}
          title={STR.board.settingsMenu}
        >
          <MoreVertical aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        
        aria-label={STR.board.settingsMenu}
        className="w-60 p-2"
      >
        <button
          type="button"
          disabled={!canSave}
          onClick={flip}
          aria-pressed={flipped}
          title={canSave ? STR.board.flipHint : STR.board.settingsGuest}
          className={cn(
            'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-ink transition-colors',
            'hover:bg-surface-3 focus-visible:bg-surface-3 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
            'disabled:cursor-not-allowed disabled:text-ink-3 disabled:hover:bg-transparent',
          )}
        >
          <FlipVertical2 aria-hidden="true" className="size-4 shrink-0 text-ink-2" />
          <span className="min-w-0 flex-1">{STR.board.flip}</span>
          
          {flipped ? <Check aria-hidden="true" className="size-4 shrink-0 text-accent" /> : null}
        </button>
        
        <p className="px-2 pt-1 pb-0.5 text-[11px] leading-snug text-ink-3">
          {canSave ? STR.board.settingsLead : STR.board.settingsGuest}
        </p>
      </PopoverContent>
    </Popover>
  );
}
