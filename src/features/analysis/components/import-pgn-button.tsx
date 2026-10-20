import { Download } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function ImportPgnButton({ onFile }: { onFile: (file: File) => void }) {
  return (
    <Tooltip label={STR.analysisBoard.importPgnHint} side="top">
      <label
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'icon' }),
          'h-10 w-10 shrink-0 cursor-pointer text-ink-2 hover:text-ink [&_svg]:size-5',
          'focus-within:ring-2 focus-within:ring-focus',
        )}
      >
        <Download aria-hidden="true" />
        <span className="sr-only">{STR.analysisBoard.importPgn}</span>
        <input
          type="file"
          accept=".pgn,application/x-chess-pgn,text/plain"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            
            
            event.target.value = '';
            if (file) onFile(file);
          }}
        />
      </label>
    </Tooltip>
  );
}
