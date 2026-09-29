import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePickPanel } from '@/features/session/use-pick-panel';
import { SESSION_VOLUMES } from '@/features/session/constants';
import type { TrainingCategory } from '@/api/session';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


function PickHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.session.pickTitle}</CardTitle>
      <CardDescription>{STR.session.pickHint}</CardDescription>
    </CardHeader>
  );
}


function pickChipClass(isActive: boolean): string {
  return cn(
    
    'inline-flex min-h-11 items-center rounded-md border px-3.5 text-sm font-medium transition-colors',
    isActive
      ? 'border-accent bg-accent text-accent-ink'
      : 'border-border-strong bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink',
  );
}


function PickBody({
  categories,
  onStart,
}: {
  categories: TrainingCategory[];
  onStart: (category: TrainingCategory, volume: number) => void;
}) {
  const { category, volume, pickCategory, pickVolume } = usePickPanel();

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-medium text-ink-2">
          {STR.session.categoryLabel}
        </legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => pickCategory(c)}
              className={pickChipClass(category === c)}
            >
              {STR.session.categoryLabels[c]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-medium text-ink-2">
          {STR.session.volumeLabel}
        </legend>
        <div className="flex flex-wrap gap-2">
          {SESSION_VOLUMES.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={volume === v}
              onClick={() => pickVolume(v)}
              className={pickChipClass(volume === v)}
            >
              {v}
            </button>
          ))}
        </div>
      </fieldset>

      <Button
        type="button"
        className="self-start"
        disabled={!category}
        onClick={() => category && onStart(category, volume)}
      >
        {STR.session.start}
      </Button>
    </div>
  );
}


export function PickPanel({
  categories,
  onStart,
}: {
  categories: TrainingCategory[];
  onStart: (category: TrainingCategory, volume: number) => void;
}) {
  return (
    <Card>
      <PickHeader />
      <CardContent>
        <PickBody categories={categories} onStart={onStart} />
      </CardContent>
    </Card>
  );
}
