import { STR } from '@/ui/strings';


export function ReviewReport({ text }: { text: string }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-sm font-medium text-ink">{STR.gameReview.reportBlockTitle}</h2>
      <pre className="max-h-64 overflow-auto rounded-md bg-surface-2 px-3 py-2 text-[15px] leading-relaxed whitespace-pre-wrap text-ink-2">
        {text}
      </pre>
    </section>
  );
}
