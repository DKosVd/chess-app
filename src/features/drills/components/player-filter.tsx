import type { DrillPlayerSuggestion } from '@/api/drills';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { DRILL_FILTER_MAX_LENGTH } from '@/features/drills/constants';
import { matchingPlayerName, playerGamesText } from '@/features/drills/utils/player-suggestions';
import { useDrillPlayerField } from '@/features/drills/hooks/use-drill-player-field';




const PLAYER_INPUT_ID = 'drill-player';
const PLAYER_HINT_ID = 'drill-player-hint';
const PLAYER_LIST_ID = 'drill-player-suggestions';


function playerOptionId(index: number): string {
  return `drill-player-option-${index}`;
}


function PlayerFilterSuggestions({
  suggestions,
  activeIndex,
  onChoose,
}: {
  suggestions: readonly DrillPlayerSuggestion[];
  activeIndex: number;
  onChoose: (name: string) => void;
}) {
  if (suggestions.length === 0) return null;

  return (
    <ul
      id={PLAYER_LIST_ID}
      role="listbox"
      aria-label={STR.drills.playerSuggestions}
      className="mt-1 flex max-w-md flex-col overflow-hidden rounded-md border border-border-strong bg-surface-2"
    >
      {suggestions.map((suggestion, index) => (
        <li
          key={suggestion.name}
          id={playerOptionId(index)}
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
}: {
  value: string;
  onChange: (next: string) => void;
  onChoose: (name: string) => void;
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

  
  const activeId = field.activeIndex >= 0 ? playerOptionId(field.activeIndex) : undefined;

  return (
    <div className="flex flex-col">
      <Input
        id={PLAYER_INPUT_ID}
        value={value}
        onChange={(event) => handleInput(event.target.value)}
        onFocus={field.onFocus}
        onBlur={field.onBlur}
        onKeyDown={field.onKeyDown}
        placeholder={STR.drills.playerPlaceholder}
        maxLength={DRILL_FILTER_MAX_LENGTH}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={PLAYER_HINT_ID}
        role="combobox"
        aria-expanded={field.open}
        aria-autocomplete="list"
        aria-controls={field.open ? PLAYER_LIST_ID : undefined}
        aria-activedescendant={activeId}
        className="w-full max-w-md"
      />
      {field.open ? (
        <PlayerFilterSuggestions
          suggestions={field.suggestions}
          activeIndex={field.activeIndex}
          onChoose={choose}
        />
      ) : null}
      <p id={PLAYER_HINT_ID} className="mt-1 max-w-md text-xs text-ink-2">
        {field.isSearching
          ? `${STR.drills.playerHint} ${STR.drills.playerSearching}`
          : STR.drills.playerHint}
      </p>
      
      {field.invalid ? (
        <p role="status" className="mt-1 max-w-md text-xs text-ink-2">
          {STR.drills.playerEmpty}
        </p>
      ) : null}
      {value ? (
        <button
          type="button"
          onClick={clear}
          className="mt-1 self-start text-xs text-ink-2 transition-colors hover:text-ink"
        >
          {STR.drills.playerClear}
        </button>
      ) : null}
    </div>
  );
}


export function PlayerFilter({
  value,
  onChange,
  onChoose,
}: {
  value: string;
  onChange: (next: string) => void;
  onChoose: (name: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor={PLAYER_INPUT_ID} className="text-sm font-medium text-ink">
        {STR.drills.playerLabel}
      </label>
      <PlayerFilterBody value={value} onChange={onChange} onChoose={onChoose} />
    </div>
  );
}
