import { WifiSlash } from '@phosphor-icons/react';
import { STR } from '@/ui/strings';
import { useOnline } from '@/features/pwa/hooks/use-online';


export function OfflineNotice() {
  const online = useOnline();
  if (online) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border-b border-border bg-surface-2 px-4 py-2 text-[13px] text-ink-2"
    >
      <WifiSlash aria-hidden="true" className="size-4 shrink-0" />
      <span className="truncate">{STR.pwa.offline}</span>
    </div>
  );
}
