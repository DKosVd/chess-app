import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { BOARD_THEMES, type BoardThemeId } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const PREVIEW_FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';


function SettingsHeader() {
  return (
    <div className="max-w-xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.settings.kicker}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.settings.title}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{STR.settings.lead}</p>
    </div>
  );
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
              'flex items-center gap-3 rounded-md border bg-surface-2/50 px-3 py-2 text-left text-sm transition-colors',
              selected
                ? 'border-primary/60 text-ink'
                : 'border-border text-ink-muted hover:border-border-strong hover:text-ink',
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
        <span className="text-xs text-ink-muted">{text}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-primary"
      />
    </label>
  );
}


function SettingsBody() {
  const { prefs, setPrefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];

  return (
    <div className="grid w-full max-w-3xl grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{STR.settings.previewTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <InteractiveBoard
            fen={PREVIEW_FEN}
            orientation={prefs.boardOrientation}
            lightSquare={theme.light}
            darkSquare={theme.dark}
            showNotation={prefs.showNotation}
          />
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{STR.settings.themeTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-2 text-xs text-ink-faint">{STR.settings.themeHint}</p>
            <ThemePicker active={prefs.themeId} onChange={(themeId) => setPrefs({ themeId })} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{STR.settings.notationTitle}</CardTitle>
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

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{STR.settings.flipTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={prefs.boardOrientation === 'white' ? 'default' : 'outline'}
                onClick={() => setPrefs({ boardOrientation: 'white' })}
              >
                {STR.settings.flipWhite}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={prefs.boardOrientation === 'black' ? 'default' : 'outline'}
                onClick={() => setPrefs({ boardOrientation: 'black' })}
              >
                {STR.settings.flipBlack}
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="px-1 text-xs text-ink-faint">{STR.settings.savedNote}</p>
      </div>
    </div>
  );
}


export function SettingsPage() {
  return (
    <div className="flex flex-col gap-5">
      <SettingsHeader />
      <SettingsBody />
    </div>
  );
}
