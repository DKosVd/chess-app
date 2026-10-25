import { DownloadSimple } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { STR } from '@/ui/strings';
import { downloadPgn, pgnFileName } from '@/features/analysis/utils/download-pgn';


export function ExportPgnButton({ pgn }: { pgn: string }) {
  if (!pgn.trim()) return null;

  return (
    <Tooltip label={STR.analysisBoard.exportPgnHint} side="top">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={STR.analysisBoard.exportPgn}
        onClick={() => downloadPgn(pgn, pgnFileName())}
        className="h-10 w-10 shrink-0 text-ink-2 hover:text-ink"
      >
        <DownloadSimple aria-hidden="true" className="size-5" />
      </Button>
    </Tooltip>
  );
}
