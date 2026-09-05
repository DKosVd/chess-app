import { STR } from '@/ui/strings';


export function RouteLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] items-center justify-center"
    >
      <span
        aria-hidden="true"
        className="h-6 w-6 animate-spin rounded-full border-2 border-border-strong border-t-primary"
      />
      <span className="sr-only">{STR.common.loading}</span>
    </div>
  );
}
