import { DownloadSimple } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { useInstallPrompt } from '@/features/pwa/hooks/use-install-prompt';


export function InstallButton({ collapsed = false }: { collapsed?: boolean }) {
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;

  return (
    <Button
      variant="ghost"
      size={collapsed ? 'icon' : 'sm'}
      onClick={install}
      aria-label={STR.pwa.install}
      className={cn(collapsed ? 'size-11' : 'w-full justify-start')}
    >
      <DownloadSimple aria-hidden="true" />
      {collapsed ? null : <span className="truncate">{STR.pwa.install}</span>}
    </Button>
  );
}
