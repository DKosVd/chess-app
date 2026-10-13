import { Switch } from '@/components/ui/switch';
import { STR } from '@/ui/strings';
import { usePuzzleAutoNextToggle } from '@/features/puzzles/hooks/puzzle-auto-next-store';


function AutoNextLabel() {
  return (
    <span className="flex flex-col">
      <span className="text-[13px] font-medium text-ink-2">{STR.puzzles.autoNextLabel}</span>
      <span className="text-xs text-ink-3">{STR.puzzles.autoNextHint}</span>
    </span>
  );
}


function AutoNextSwitch() {
  const { autoNext, setAutoNext } = usePuzzleAutoNextToggle();

  
  
  
  return (
    <Switch
      checked={autoNext}
      onCheckedChange={setAutoNext}
      aria-label={STR.puzzles.autoNextLabel}
    />
  );
}


export function PuzzleAutoNextToggle() {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-border px-3 py-2 select-none">
      <AutoNextLabel />
      <AutoNextSwitch />
    </label>
  );
}
