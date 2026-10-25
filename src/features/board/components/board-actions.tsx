import { TextAlignLeft, Table, SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { STR } from '@/ui/strings';
import { useBoardExtrasStore, useMoveListView } from '@/features/board/hooks/board-extras-store';
import { toggledMoveListView } from '@/features/board/utils/move-list-view';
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
  const Icon = enabled ? SpeakerHigh : SpeakerSlash;

  return (
    <Tooltip label={STR.board.soundHint} side="top">
      <Button
        variant="ghost"
        size="icon"
        className="h-11 w-11 shrink-0 text-ink-2 [&_svg]:size-6"
        aria-label={STR.board.sound}
        aria-pressed={enabled}
        onClick={() => setEnabled(!useBoardSoundStore.getState().enabled)}
      >
        <Icon aria-hidden="true" />
      </Button>
    </Tooltip>
  );
}


function ListViewAction() {
  const view = useMoveListView();
  const inline = view === 'inline';

  return (
    <Tooltip label={inline ? STR.gameHistory.viewTableHint : STR.gameHistory.viewInlineHint}>
      <Button
        variant="ghost"
        size="icon"
        className="h-11 w-11 shrink-0 text-ink-2 [&_svg]:size-6"
        aria-label={STR.gameHistory.viewLabel}
        aria-pressed={inline}
        onClick={() => useBoardExtrasStore.getState().setListView(toggledMoveListView(view))}
      >
        {inline ? <TextAlignLeft aria-hidden="true" /> : <Table aria-hidden="true" />}
      </Button>
    </Tooltip>
  );
}


export function BoardActionsRow({
  listView = false,
  extra,
}: {
  listView?: boolean;
  extra?: ReactNode;
} = {}) {
  const actions = useContext(BoardActionsContext);
  if (!actions) return null;

  return (
    <div data-board-actions="" className="flex items-center gap-1">
      {actions.flip ? (
        <BoardFlipButton flipped={actions.flip.flipped} onFlip={actions.flip.flip} />
      ) : null}
      <SoundAction />
      {listView ? <ListViewAction /> : null}
      {extra}
    </div>
  );
}
