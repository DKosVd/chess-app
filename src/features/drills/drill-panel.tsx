import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { IMPLEMENTED_DRILL_KINDS, IMPLEMENTED_DRILL_MODES, drillHref } from './constants';
import { useDrillPicker } from './use-drill-picker';
import { useDrillRatings } from './use-drill-ratings';


function DrillPanelHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.drills.title}</CardTitle>
      <CardDescription>{STR.drills.lead}</CardDescription>
    </CardHeader>
  );
}


function DrillPanelBody() {
  const picker = useDrillPicker();
  const ratings = useDrillRatings();
  const [, navigate] = useLocation();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2.5">
        <p className="text-sm font-medium text-ink">{STR.drills.kindLabel}</p>
        <div className="flex flex-wrap gap-2">
          {IMPLEMENTED_DRILL_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={picker.kind === kind}
              onClick={() => picker.pickKind(kind)}
              className={cn(
                'flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors',
                picker.kind === kind
                  ? 'border-primary bg-primary text-ink-on-primary'
                  : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
              )}
            >
              <span>{STR.drills.kinds[kind]}</span>
              {ratings[kind] !== undefined ? (
                <span className="tabular text-xs opacity-70">{ratings[kind]}</span>
              ) : null}
            </button>
          ))}
        </div>
        <p className="text-xs text-ink-faint">{STR.drills.kindHints[picker.kind]}</p>
      </div>

      {picker.stormAllowed && IMPLEMENTED_DRILL_MODES.length > 1 ? (
        <div className="flex flex-col gap-2.5">
          <p className="text-sm font-medium text-ink">{STR.drills.modeLabel}</p>
          <div className="flex flex-wrap gap-2">
            {IMPLEMENTED_DRILL_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={picker.mode === mode}
                onClick={() => picker.pickMode(mode)}
                className={cn(
                  'rounded-md border px-3 py-2 text-sm transition-colors',
                  picker.mode === mode
                    ? 'border-primary bg-primary text-ink-on-primary'
                    : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
                )}
              >
                {STR.drills.modes[mode]}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <Button type="button" onClick={() => navigate(drillHref(picker.kind, picker.mode))}>
        {STR.drills.start}
      </Button>
    </div>
  );
}


export function DrillPanel() {
  return (
    <Card className="max-w-lg">
      <DrillPanelHeader />
      <CardContent>
        <DrillPanelBody />
      </CardContent>
    </Card>
  );
}
