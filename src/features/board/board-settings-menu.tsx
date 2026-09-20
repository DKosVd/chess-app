import { Check, FlipVertical2, MoreVertical, SlidersHorizontal } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { useBoardSettingsMenu } from './use-board-settings-menu';


export function BoardSettingsMenu({
  flipped,
  onFlip,
}: {
  
  flipped: boolean;
  
  onFlip: () => void;
}) {
  const { open, setOpen } = useBoardSettingsMenu();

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
          onClick={onFlip}
          aria-pressed={flipped}
          title={STR.board.flipHint}
          className={cn(
            'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-ink transition-colors',
            'hover:bg-surface-3 focus-visible:bg-surface-3 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
          )}
        >
          <FlipVertical2 aria-hidden="true" className="size-4 shrink-0 text-ink-2" />
          <span className="min-w-0 flex-1">{STR.board.flip}</span>
          
          {flipped ? <Check aria-hidden="true" className="size-4 shrink-0 text-accent" /> : null}
        </button>
        <Link
          href={ROUTES.settings}
          className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-ink transition-colors hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0 text-ink-2" />
          <span className="min-w-0 flex-1">{STR.board.appearanceLink}</span>
        </Link>
      </PopoverContent>
    </Popover>
  );
}
