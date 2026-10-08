import { Check, Columns2, MoreVertical, RotateCcwSquare, Volume2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { useBoardSoundSetting, useBoardSoundStore } from './sound-store';
import { useBoardSettingsMenu } from './use-board-settings-menu';




function MenuRow({
  icon,
  label,
  hint,
  active,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  hint: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    
    
    <Tooltip label={hint} side="left">
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={cn(
          'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-ink transition-colors',
          'hover:bg-surface-3 focus-visible:bg-surface-3',
        )}
      >
        {icon}
        <span className="min-w-0 flex-1">{label}</span>
        {active ? <Check aria-hidden="true" className="size-4 shrink-0 text-accent-text" /> : null}
      </button>
    </Tooltip>
  );
}


function FlipItem({ flipped, onFlip }: { flipped: boolean; onFlip: () => void }) {
  return (
    <MenuRow
      
      
      
      
      
      icon={<RotateCcwSquare aria-hidden="true" className="size-4 shrink-0 text-ink-2" />}
      label={STR.board.flip}
      hint={STR.board.flipHint}
      active={flipped}
      onClick={onFlip}
    />
  );
}


function SoundItem() {
  const { enabled, setEnabled } = useBoardSoundSetting();

  return (
    <MenuRow
      icon={<Volume2 aria-hidden="true" className="size-4 shrink-0 text-ink-2" />}
      label={STR.board.sound}
      hint={STR.board.soundHint}
      active={enabled}
      onClick={() => setEnabled(!useBoardSoundStore.getState().enabled)}
    />
  );
}


function SplitItem({ split, onToggle }: { split: boolean; onToggle: () => void }) {
  return (
    <MenuRow
      icon={<Columns2 aria-hidden="true" className="size-4 shrink-0 text-ink-2" />}
      label={STR.board.split}
      hint={STR.board.splitHint}
      active={split}
      onClick={onToggle}
    />
  );
}


export function BoardSettingsMenu({
  flipped,
  onFlip,
  split,
}: {
  
  flipped?: boolean;
  
  onFlip?: () => void;
  
  split?: { split: boolean; onToggle: () => void };
}) {
  const { open, setOpen } = useBoardSettingsMenu();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      
      <Tooltip label={STR.board.settingsMenuHint} side="bottom">
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-ink-2"
            aria-label={STR.board.settingsMenu}
          >
            <MoreVertical aria-hidden="true" />
          </Button>
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent
        align="end"
        
        aria-label={STR.board.settingsMenu}
        className="w-60 p-2"
      >
        {onFlip ? <FlipItem flipped={flipped ?? false} onFlip={onFlip} /> : null}
        {split ? <SplitItem split={split.split} onToggle={split.onToggle} /> : null}
        <SoundItem />
      </PopoverContent>
    </Popover>
  );
}
