import { STR } from '@/ui/strings';


export function ReviewPage() {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.nav.review}
      </h1>
      <p className="max-w-xl text-sm text-ink-muted">{STR.review.stub}</p>
    </div>
  );
}
