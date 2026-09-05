import { STR } from '@/ui/strings';


export function TrainingRoomPage() {
  return (
    <div className="flex flex-col gap-6 py-6 sm:py-10">
      <div className="max-w-2xl">
        <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
          {STR.training.title}
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
          {STR.training.title}
        </h1>
        <p className="mt-2 text-base text-ink-muted">{STR.training.stubText}</p>
      </div>
    </div>
  );
}
