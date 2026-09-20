import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BoardLayout } from '@/features/board/board-layout';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { useBoardFlip } from '@/features/board/use-board-flip';
import { BOARD_THEMES, type BoardThemeId } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const PREVIEW_FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';


function SettingsHeader() {
  return <PageHeader title={STR.settings.title} description={STR.settings.lead} />;
}


function ThemePicker({
  active,
  onChange,
}: {
  active: BoardThemeId;
  onChange: (id: BoardThemeId) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {Object.entries(BOARD_THEMES).map(([id, colors]) => {
        const themeId = id as BoardThemeId;
        const selected = themeId === active;
        return (
          <button
            key={themeId}
            type="button"
            onClick={() => onChange(themeId)}
            aria-pressed={selected}
            className={cn(
              'flex items-center gap-3 rounded-md border bg-surface-2 px-3 py-2 text-left text-sm transition-colors',
              selected
                ? 'border-accent/60 text-ink'
                : 'border-border text-ink-2 hover:border-border-strong hover:text-ink',
            )}
          >
            <span className="grid h-7 w-12 shrink-0 grid-cols-2 overflow-hidden rounded-[4px] ring-1 ring-border-strong">
              <span style={{ backgroundColor: colors.light }} />
              <span style={{ backgroundColor: colors.dark }} />
            </span>
            {STR.settings.themes[themeId]}
          </button>
        );
      })}
    </div>
  );
}


function ToggleRow({
  title,
  text,
  checked,
  onChange,
}: {
  title: string;
  text: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 select-none">
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-ink">{title}</span>
        <span className="text-xs text-ink-2">{text}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-accent"
      />
    </label>
  );
}


function SettingsBody() {
  const { prefs, setPrefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];
  const flip = useBoardFlip();

  return (
    <BoardLayout
      header={<SettingsHeader />}
      turn={null}
      flip={flip}
      board={
        <InteractiveBoard
          fen={PREVIEW_FEN}
          orientation={flip.flipped ? 'black' : 'white'}
          lightSquare={theme.light}
          darkSquare={theme.dark}
          showNotation={prefs.showNotation}
        />
      }
      panel={
        <>
          <Card>
            <CardHeader>
              <CardTitle>{STR.settings.themeTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-xs text-ink-3">{STR.settings.themeHint}</p>
              <ThemePicker active={prefs.themeId} onChange={(themeId) => setPrefs({ themeId })} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{STR.settings.notationTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              <ToggleRow
                title={STR.settings.notationTitle}
                text={STR.settings.notationText}
                checked={prefs.showNotation}
                onChange={(showNotation) => setPrefs({ showNotation })}
              />
            </CardContent>
          </Card>

          <p className="px-1 text-xs text-ink-3">{STR.settings.savedNote}</p>
        </>
      }
    />
  );
}


export function SettingsPage() {
  return <SettingsBody />;
}
