import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { OpeningSuggestion } from '@/features/drills/utils/opening-suggestions';
import { DRILL_OPENING_INPUT_MAX_LENGTH } from '@/features/drills/constants';
import { useDrillOpeningField } from '@/features/drills/hooks/use-drill-opening-field';




const OPENING_INPUT_ID = 'drill-opening';
const OPENING_HINT_ID = 'drill-opening-hint';
const OPENING_LIST_ID = 'drill-opening-suggestions';


function openingOptionId(suggestion: OpeningSuggestion): string {
  return `drill-opening-option-${suggestion.kind}-${suggestion.name}`;
}


function suggestionCode(suggestion: OpeningSuggestion): string {
  return suggestion.kind === 'family' ? suggestion.code : suggestion.eco;
}


function OpeningFilterSuggestions({
  suggestions,
  activeIndex,
  onChoose,
}: {
  suggestions: readonly OpeningSuggestion[];
  activeIndex: number;
  onChoose: (suggestion: OpeningSuggestion) => void;
}) {
  if (suggestions.length === 0) return null;

  return (
    <ul
      id={OPENING_LIST_ID}
      role="listbox"
      aria-label={STR.drills.openingSuggestions}
      className="mt-1 flex max-w-md flex-col overflow-hidden rounded-md border border-border-strong bg-surface-2"
    >
      {suggestions.map((suggestion, index) => (
        <li
          key={openingOptionId(suggestion)}
          id={openingOptionId(suggestion)}
          role="option"
          aria-selected={index === activeIndex}
          
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChoose(suggestion)}
          className={cn(
            'flex cursor-pointer list-none items-baseline gap-2 px-3 py-2 text-left text-sm transition-colors',
            index === activeIndex ? 'bg-surface-3 text-ink' : 'text-ink-2 hover:text-ink',
          )}
        >
          <span className="machine shrink-0 text-[13px] font-medium text-ink">
            {suggestionCode(suggestion)}
          </span>
          <span className="min-w-0 truncate">{suggestion.name}</span>
        </li>
      ))}
    </ul>
  );
}


function OpeningFilterBody({
  value,
  chosen,
  onChange,
  onChoose,
  onClear,
}: {
  value: string;
  chosen: boolean;
  onChange: (next: string) => void;
  onChoose: (suggestion: OpeningSuggestion) => void;
  onClear: () => void;
}) {
  const field = useDrillOpeningField(value, onChoose, onClear);
  const active = field.activeIndex >= 0 ? field.suggestions[field.activeIndex] : undefined;
  
  
  const invalid = Boolean(value.trim()) && !chosen;

  return (
    <div className="flex flex-col">
      <Input
        id={OPENING_INPUT_ID}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={field.onFocus}
        onBlur={field.onBlur}
        onKeyDown={field.onKeyDown}
        placeholder={STR.drills.openingPlaceholder}
        maxLength={DRILL_OPENING_INPUT_MAX_LENGTH}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={invalid ? OPENING_HINT_ID : undefined}
        role="combobox"
        aria-expanded={field.open}
        aria-autocomplete="list"
        aria-controls={field.open ? OPENING_LIST_ID : undefined}
        aria-activedescendant={active ? openingOptionId(active) : undefined}
        className="w-full max-w-md"
      />
      {field.open ? (
        <OpeningFilterSuggestions
          suggestions={field.suggestions}
          activeIndex={field.activeIndex}
          onChoose={field.choose}
        />
      ) : null}
      {invalid ? (
        <p id={OPENING_HINT_ID} role="status" className="mt-1 max-w-md text-xs text-ink-2">
          {STR.drills.openingEmpty}
        </p>
      ) : null}
      {value ? (
        <button
          type="button"
          onClick={field.clear}
          className="mt-1 self-start text-xs text-ink-2 transition-colors hover:text-ink"
        >
          {STR.drills.openingClear}
        </button>
      ) : null}
    </div>
  );
}


export function OpeningFilter({
  value,
  chosen,
  onChange,
  onChoose,
  onClear,
}: {
  value: string;
  
  chosen: boolean;
  onChange: (next: string) => void;
  onChoose: (suggestion: OpeningSuggestion) => void;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor={OPENING_INPUT_ID} className="text-sm font-medium text-ink">
        {STR.drills.openingLabel}
      </label>
      <OpeningFilterBody
        value={value}
        chosen={chosen}
        onChange={onChange}
        onChoose={onChoose}
        onClear={onClear}
      />
    </div>
  );
}
