import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { cn } from '@/lib/cn';


export function PieceGlyph({ code, className }: { code: string; className?: string }) {
  const look = useBoardLook();
  const render = look.pieces[code];

  return (
    <span
      aria-hidden="true"
      className={cn('block size-6 shrink-0 [&_svg]:h-full [&_svg]:w-full', className)}
    >
      {render ? render({}) : null}
    </span>
  );
}


export function SplitPieceGlyph({
  left,
  right,
  className,
}: {
  left: string;
  right: string;
  className?: string;
}) {
  const look = useBoardLook();
  const leftRender = look.pieces[left];
  const rightRender = look.pieces[right];

  return (
    <span aria-hidden="true" className={cn('relative block size-6 shrink-0', className)}>
      <span
        className="absolute inset-0 [&_svg]:h-full [&_svg]:w-full"
        style={{ clipPath: 'inset(0 50% 0 0)' }}
      >
        {leftRender ? leftRender({}) : null}
      </span>
      <span
        className="absolute inset-0 [&_svg]:h-full [&_svg]:w-full"
        style={{ clipPath: 'inset(0 0 0 50%)' }}
      >
        {rightRender ? rightRender({}) : null}
      </span>
    </span>
  );
}
