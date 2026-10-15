import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { DrillColor, DrillFilter, DrillKind, DrillMode, DrillResult } from '@/api/drills';
import { Input } from '@/components/ui/input';
import { DRILL_FILTER_MAX_LENGTH, GUESS_DRILL_KIND } from '@/features/drills/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  DRILL_KIND_ICONS,
  EDITORIAL_DRILL_KINDS,
  IMPLEMENTED_DRILL_MODES,
  drillRunHref,
  ecoFamilyLabel,
  stormTimeLimitSeconds,
} from '@/features/drills/constants';
import type { DrillSettingId } from '@/features/drills/utils/drill-settings';
import { CUSTOM_DRILL_KIND } from '@/features/drills/utils/custom-game';
import { CustomGameField } from './custom-game-field';
import { EcoFilter } from './eco-filter';
import { OPPONENT_LABELS, PlayerFilter } from './player-filter';
import { useDrillSetup } from '@/features/drills/hooks/use-drill-setup';


const COLOR_CHOICES: readonly (DrillColor | undefined)[] = [undefined, 'w', 'b'];



const RESULT_CHOICES: readonly (DrillResult | undefined)[] = [undefined, 'WIN', 'LOSS', 'DRAW'];


function TextField({
  label,
  hint,
  placeholder,
  value,
  onChange,
  fieldId,
  error = false,
  mono = false,
}: {
  label: string;
  hint: string;
  placeholder: string;
  value: string;
  onChange: (next: string) => void;
  fieldId: string;
  error?: boolean;
  mono?: boolean;
}) {
  const hintId = `${fieldId}-hint`;
  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-ink">
        {label}
      </label>
      <Input
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={DRILL_FILTER_MAX_LENGTH}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={hintId}
        className={cn('w-full max-w-md', mono ? 'machine' : null)}
      />
      <p
        id={hintId}
        role={error ? 'alert' : undefined}
        className={cn('max-w-md text-xs', error ? 'text-miss-text' : 'text-ink-2')}
      >
        {hint}
      </p>
    </div>
  );
}

function FilterChip({ text }: { text: string }) {
  return (
    <span className="rounded-full border border-border-strong bg-surface-2 px-2 py-0.5 text-xs text-ink-2">
      {text}
    </span>
  );
}


function DrillKindHeader({ kind }: { kind: DrillKind }) {
  const Icon = DRILL_KIND_ICONS[kind];
  const editorial = EDITORIAL_DRILL_KINDS.has(kind);

  return (
    <header className="flex items-start gap-4">
      <span
        aria-hidden="true"
        className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text"
      >
        <Icon className="size-6" />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <DialogTitle className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
            {STR.drills.kinds[kind]}
          </DialogTitle>
          {editorial ? <Badge size="md">{STR.drills.editorialBadge}</Badge> : null}
        </div>
        <p className="text-sm text-ink-2">{STR.drills.kindSummary[kind]}</p>
      </div>
    </header>
  );
}


function ChoiceButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'min-h-11 rounded-md border px-3 py-1.5 text-sm transition-colors',
        pressed
          ? 'border-accent bg-accent-soft text-ink'
          : 'border-border-strong bg-surface-2 text-ink-2 hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}


function DrillSetupBody({
  kind,
  onStart,
  hrefFor,
}: {
  kind: DrillKind;
  onStart: (href: string) => void;
  
  hrefFor: (mode: DrillMode, filter: DrillFilter, pgn?: string) => string;
}) {
  const {
    mode,
    setMode,
    settings,
    showModes,
    query,
    setQuery,
    eco,
    setEco,
    opening,
    setOpening,
    playerDraft,
    setPlayerDraft,
    setPlayer,
    opponentDraft,
    setOpponentDraft,
    setOpponent,
    result,
    setResult,
    fenDraft,
    setFen,
    fenError,
    validateFen,
    color,
    setColor,
    filter,
    hasFilter,
    clearFilter,
    pgn,
    setPgn,
    pgnError,
    custom,
    side,
    validatePgn,
  } = useDrillSetup(kind);

  
  
  const start = () => {
    
    
    if (!validatePgn()) return;
    
    
    if (custom ? false : !validateFen()) return;
    onStart(
      custom
        ? 
          
          hrefFor('single', { color: side }, pgn.trim())
        : hrefFor(mode, filter),
    );
  };

  
  const clearAll = () => clearFilter();

  
  
  const stormHint = stormTimeLimitSeconds(kind)
    ? STR.drills.modeHints.stormTimed
    : STR.drills.modeHints.stormUntimed;

  return (
    <div className="flex flex-col gap-6">
      
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          start();
        }}
      >
        {custom ? null : <p className="text-sm font-medium text-ink">{STR.drills.filterTitle}</p>}
        
        <div className="flex flex-col gap-2.5">
          <p className="text-sm font-medium text-ink">{STR.drills.colorLabel}</p>
          <div role="group" aria-label={STR.drills.colorLabel} className="flex flex-wrap gap-2">
            {(custom ? COLOR_CHOICES.filter((value) => value !== undefined) : COLOR_CHOICES).map(
              (value) => (
                <ChoiceButton
                  key={value ?? 'any'}
                  pressed={(custom ? side : color) === value}
                  onClick={() => setColor(value)}
                >
                  {value ? STR.drills.colors[value] : STR.drills.colors.any}
                </ChoiceButton>
              ),
            )}
          </div>
        </div>

        
        {kind === CUSTOM_DRILL_KIND ? (
          <CustomGameField value={pgn} error={pgnError} active={custom} onChange={setPgn} />
        ) : null}

        
        {custom ? null : (
          <>
            
            <TextField
              label={STR.drills.filterLabel}
              hint={STR.drills.filterHint}
              placeholder={STR.drills.filterPlaceholder}
              value={query}
              onChange={setQuery}
              fieldId="drill-query"
            />

            <EcoFilter value={eco} onChange={setEco} />

            
            <TextField
              label={STR.drills.openingLabel}
              hint={STR.drills.openingHint}
              placeholder={STR.drills.openingPlaceholder}
              value={opening}
              onChange={setOpening}
              fieldId="drill-opening"
            />

            <PlayerFilter value={playerDraft} onChange={setPlayerDraft} onChoose={setPlayer} />

            
            <PlayerFilter
              value={opponentDraft}
              onChange={setOpponentDraft}
              onChoose={setOpponent}
              labels={OPPONENT_LABELS}
              fieldId="drill-opponent"
            />

            
            <div className="flex flex-col gap-2.5">
              <p className="text-sm font-medium text-ink">{STR.drills.resultLabel}</p>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label={STR.drills.resultLabel}
              >
                {RESULT_CHOICES.map((value) => (
                  <ChoiceButton
                    key={value ?? 'any'}
                    pressed={result === value}
                    onClick={() => setResult(value)}
                  >
                    {value ? STR.drills.resultWords[value] : STR.drills.resultAny}
                  </ChoiceButton>
                ))}
              </div>
              <p className="text-xs text-ink-2">{STR.drills.resultHint}</p>
            </div>

            
            {kind === GUESS_DRILL_KIND ? (
              <TextField
                label={STR.drills.fenLabel}
                hint={fenError ? STR.drills.fenInvalid : STR.drills.fenHint}
                placeholder={STR.drills.fenPlaceholder}
                value={fenDraft}
                onChange={setFen}
                fieldId="drill-fen"
                error={fenError}
              />
            ) : null}
          </>
        )}

        
        {hasFilter && !custom ? (
          <div className="flex flex-wrap items-center gap-2">
            {filter.color ? <FilterChip text={STR.drills.colorWords[filter.color]} /> : null}
            {filter.q ? <FilterChip text={filter.q} /> : null}
            {filter.eco ? <FilterChip text={ecoFamilyLabel(filter.eco)} /> : null}
            {filter.opening ? <FilterChip text={filter.opening} /> : null}
            {filter.player ? <FilterChip text={filter.player} /> : null}
            {filter.opponent ? (
              <FilterChip text={`${STR.drills.opponentWord}: ${filter.opponent}`} />
            ) : null}
            {filter.result ? <FilterChip text={STR.drills.resultWords[filter.result]} /> : null}
            
            {filter.fen ? <FilterChip text={STR.drills.filterFenChip} /> : null}
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex min-h-11 items-center text-xs text-ink-2 transition-colors hover:text-ink"
            >
              {STR.drills.filterClear}
            </button>
          </div>
        ) : null}

        
        <button type="submit" aria-hidden="true" tabIndex={-1} className="hidden" />
      </form>

      
      {showModes && !custom ? (
        <div className="flex flex-col gap-2.5">
          <p className="text-sm font-medium text-ink">{STR.drills.modeLabel}</p>
          <div role="group" aria-label={STR.drills.modeLabel} className="flex flex-wrap gap-2">
            {IMPLEMENTED_DRILL_MODES.map((value) => (
              <ChoiceButton key={value} pressed={mode === value} onClick={() => setMode(value)}>
                {STR.drills.modes[value]}
              </ChoiceButton>
            ))}
          </div>
          
          <p className="max-w-md text-xs text-ink-2">
            {mode === 'storm' ? stormHint : STR.drills.modeHints.single}
          </p>
        </div>
      ) : null}

      
      {settings.specs.length > 0 && !custom ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm font-medium text-ink">{STR.drills.settingsTitle}</p>
          {settings.specs.map((spec) => {
            const text = STR.drills.settings[spec.id];
            const value = settings.valueOf(spec.id as DrillSettingId);
            return (
              <div key={spec.id} className="flex flex-col gap-2">
                <p className="text-sm text-ink">{text.label}</p>
                <div role="group" aria-label={text.label} className="flex flex-wrap gap-2">
                  {spec.options.map((option) => (
                    <ChoiceButton
                      key={option}
                      pressed={value === option}
                      onClick={() => settings.set(spec.id as DrillSettingId, option)}
                    >
                      {text.options[option as keyof typeof text.options]}
                    </ChoiceButton>
                  ))}
                </div>
                <p className="text-xs text-ink-3">{text.hint}</p>
              </div>
            );
          })}
        </div>
      ) : null}

      
      <div className="flex flex-wrap items-center justify-end gap-3">
        <DialogClose>
          <Button variant="destructive">{STR.drills.setupClose}</Button>
        </DialogClose>
        <Button type="button" onClick={start}>
          {STR.drills.start}
        </Button>
      </div>
    </div>
  );
}


export function DrillSetupDialog({
  kind,
  open,
  onOpenChange,
  onStart,
  hrefFor,
}: {
  kind: DrillKind;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  
  onStart: (href: string) => void;
  
  hrefFor?: (mode: DrillMode, filter: DrillFilter, pgn?: string) => string;
}) {
  const buildHref =
    hrefFor ??
    ((mode: DrillMode, filter: DrillFilter, pgn?: string) =>
      drillRunHref(kind, mode, filter, undefined, pgn));
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      
      <DialogContent
        layer="viewport"
        overlay="attention"
        outsideClick="keep"
        className="relative w-full max-w-xl items-stretch gap-0 p-5 sm:p-6"
      >
        
        <DialogClose>
          <Button
            variant="ghost"
            size="icon"
            aria-label={STR.common.close}
            className="absolute top-2 right-2"
          >
            <X aria-hidden="true" />
          </Button>
        </DialogClose>

        <div className="flex flex-col gap-5">
          <div className="pr-12">
            <DrillKindHeader kind={kind} />
          </div>
          <DrillSetupBody kind={kind} onStart={onStart} hrefFor={buildHref} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
