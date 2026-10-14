import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { STR } from '@/ui/strings';
import { useBoardSoundSetting, useBoardSoundStore } from '@/features/board/hooks/sound-store';
import { BoardFlipButton } from './board-flip-button';




export interface BoardFlip {
  flipped: boolean;
  flip: () => void;
}

const BoardActionsContext = createContext<{ flip?: BoardFlip } | null>(null);


export function BoardActionsProvider({
  flip,
  children,
}: {
  flip?: BoardFlip;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ flip }), [flip]);
  return <BoardActionsContext value={value}>{children}</BoardActionsContext>;
}


function SoundAction() {
  const { enabled, setEnabled } = useBoardSoundSetting();
  const Icon = enabled ? Volume2 : VolumeX;

  return (
    <Tooltip label={STR.board.soundHint} side="top">
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 shrink-0 text-ink-2"
        aria-label={STR.board.sound}
        aria-pressed={enabled}
        onClick={() => setEnabled(!useBoardSoundStore.getState().enabled)}
      >
        <Icon aria-hidden="true" />
      </Button>
    </Tooltip>
  );
}


export function BoardActionsRow() {
  const actions = useContext(BoardActionsContext);
  if (!actions) return null;

  return (
    <div data-board-actions="" className="flex items-center gap-1">
      {actions.flip ? (
        <BoardFlipButton flipped={actions.flip.flipped} onFlip={actions.flip.flip} />
      ) : null}
      <SoundAction />
    </div>
  );
}
