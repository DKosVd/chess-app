import { Segmented } from '@/components/ui/segmented';
import { STR } from '@/ui/strings';
import { mixStrategyLabel, PUZZLE_MIX_STRATEGIES } from '@/features/puzzles/constants';
import { usePuzzleMixStrategy } from '@/features/puzzles/hooks/use-puzzle-mix-strategy';
import type { ProfileSaveState } from '@/features/profile/hooks/use-profile-patch';




function MixStrategyText() {
  return (
    <div className="flex flex-col gap-0.5">
      <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
        {STR.puzzles.mixStrategyTitle}
      </h2>
      
      <p className="max-w-[68ch] text-[13px] text-ink-2">{STR.puzzles.mixStrategyHint}</p>
    </div>
  );
}


function MixStrategySaveStatus({ state }: { state: ProfileSaveState }) {
  if (state === 'idle') return null;
  if (state === 'error') {
    return (
      <p role="alert" className="text-[13px] text-miss-text">
        {STR.common.saveError}
      </p>
    );
  }
  return (
    <p role="status" className="text-[13px] text-ink-2">
      {state === 'saving' ? STR.common.saving : STR.common.saved}
    </p>
  );
}


function MixStrategyChoice() {
  const { strategy, setStrategy, canSave, saveState } = usePuzzleMixStrategy();
  if (!canSave) return null;

  return (
    <>
      <Segmented
        label={STR.puzzles.mixStrategyTitle}
        size="sm"
        value={strategy}
        onChange={setStrategy}
        options={PUZZLE_MIX_STRATEGIES.map((value) => ({
          value,
          label: mixStrategyLabel(value),
        }))}
      />
      <MixStrategySaveStatus state={saveState} />
    </>
  );
}


export function PuzzleMixStrategySetting() {
  return (
    <div className="flex flex-col items-start gap-2">
      <MixStrategyText />
      <MixStrategyChoice />
    </div>
  );
}
