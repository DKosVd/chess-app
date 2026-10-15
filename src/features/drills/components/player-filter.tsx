import type { DrillPlayerSuggestion } from '@/api/drills';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { DRILL_FILTER_MAX_LENGTH } from '@/features/drills/constants';
import { matchingPlayerName, playerGamesText } from '@/features/drills/utils/player-suggestions';
import { useDrillPlayerField } from '@/features/drills/hooks/use-drill-player-field';




export interface PlayerFilterLabels {
  label: string;
  placeholder: string;
  hint: string;
  empty: string;
  clear: string;
  suggestions: string;
}


export const PLAYER_LABELS: PlayerFilterLabels = {
  label: STR.drills.playerLabel,
  placeholder: STR.drills.playerPlaceholder,
  hint: STR.drills.playerHint,
  empty: STR.drills.playerEmpty,
  clear: STR.drills.playerClear,
  suggestions: STR.drills.playerSuggestions,
};


export const OPPONENT_LABELS: PlayerFilterLabels = {
  label: STR.drills.opponentLabel,
  placeholder: STR.drills.opponentPlaceholder,
  hint: STR.drills.opponentHint,
  empty: STR.drills.opponentEmpty,
  clear: STR.drills.opponentClear,
  suggestions: STR.drills.opponentSuggestions,
};


function fieldIds(fieldId: string) {
  return {
    input: fieldId,
    hint: `${fieldId}-hint`,
    list: `${fieldId}-suggestions`,
    option: (index: number) => `${fieldId}-option-${index}`,
  };
}


function PlayerFilterSuggestions({
  suggestions,
  activeIndex,
  onChoose,
  ids,
  labels,
}: {
  suggestions: readonly DrillPlayerSuggestion[];
  activeIndex: number;
  onChoose: (name: string) => void;
  ids: ReturnType<typeof fieldIds>;
  labels: PlayerFilterLabels;
}) {
  if (suggestions.length === 0) return null;

  return (
    <ul
      id={ids.list}
      role="listbox"
      aria-label={labels.suggestions}
      className="mt-1 flex max-w-md flex-col overflow-hidden rounded-md border border-border-strong bg-surface-2"
    >
      {suggestions.map((suggestion, index) => (
        <li
          key={suggestion.name}
          id={ids.option(index)}
          role="option"
          aria-selected={index === activeIndex}
          
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChoose(suggestion.name)}
          className={cn(
            'flex cursor-pointer list-none items-baseline gap-2 px-3 py-2 text-left text-sm transition-colors',
            index === activeIndex ? 'bg-surface-3 text-ink' : 'text-ink-2 hover:text-ink',
          )}
        >
          <span className="min-w-0 truncate text-ink">{suggestion.name}</span>
          <span className="machine ml-auto shrink-0 text-[13px] text-ink-3">
            {playerGamesText(suggestion.games)}
          </span>
        </li>
      ))}
    </ul>
  );
}


function PlayerFilterBody({
  value,
  onChange,
  onChoose,
  ids,
  labels,
}: {
  value: string;
  onChange: (next: string) => void;
  onChoose: (name: string) => void;
  ids: ReturnType<typeof fieldIds>;
  labels: PlayerFilterLabels;
}) {
  const field = useDrillPlayerField(value, onChoose);

  
  const handleInput = (next: string) => {
    onChange(next);
    onChoose(matchingPlayerName(next, field.suggestions) ?? '');
  };

  const choose = (name: string) => {
    onChange(name);
    field.choose(name);
  };

  const clear = () => {
    onChange('');
    field.clear();
  };

  
  const activeId = field.activeIndex >= 0 ? ids.option(field.activeIndex) : undefined;

  return (
    <div className="flex flex-col">
      <Input
        id={ids.input}
        value={value}
        onChange={(event) => handleInput(event.target.value)}
        onFocus={field.onFocus}
        onBlur={field.onBlur}
        onKeyDown={field.onKeyDown}
        placeholder={labels.placeholder}
        maxLength={DRILL_FILTER_MAX_LENGTH}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={ids.hint}
        role="combobox"
        aria-expanded={field.open}
        aria-autocomplete="list"
        aria-controls={field.open ? ids.list : undefined}
        aria-activedescendant={activeId}
        className="w-full max-w-md"
      />
      {field.open ? (
        <PlayerFilterSuggestions
          suggestions={field.suggestions}
          activeIndex={field.activeIndex}
          onChoose={choose}
          ids={ids}
          labels={labels}
        />
      ) : null}
      <p id={ids.hint} className="mt-1 max-w-md text-xs text-ink-2">
        {field.isSearching ? `${labels.hint} ${STR.drills.playerSearching}` : labels.hint}
      </p>
      
      {field.invalid ? (
        <p role="status" className="mt-1 max-w-md text-xs text-ink-2">
          {labels.empty}
        </p>
      ) : null}
      {value ? (
        <button
          type="button"
          onClick={clear}
          className="mt-1 self-start text-xs text-ink-2 transition-colors hover:text-ink"
        >
          {labels.clear}
        </button>
      ) : null}
    </div>
  );
}


export function PlayerFilter({
  value,
  onChange,
  onChoose,
  labels = PLAYER_LABELS,
  fieldId = 'drill-player',
}: {
  value: string;
  onChange: (next: string) => void;
  onChoose: (name: string) => void;
  
  labels?: PlayerFilterLabels;
  
  fieldId?: string;
}) {
  const ids = fieldIds(fieldId);
  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor={ids.input} className="text-sm font-medium text-ink">
        {labels.label}
      </label>
      <PlayerFilterBody
        value={value}
        onChange={onChange}
        onChoose={onChoose}
        ids={ids}
        labels={labels}
      />
    </div>
  );
}
