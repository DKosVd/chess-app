import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { EcoSuggestion } from '@/features/drills/utils/eco-suggestions';
import { DRILL_ECO_INPUT_MAX_LENGTH } from '@/features/drills/constants';
import { useDrillEcoField } from '@/features/drills/hooks/use-drill-eco-field';




const ECO_INPUT_ID = 'drill-eco';
const ECO_HINT_ID = 'drill-eco-hint';
const ECO_LIST_ID = 'drill-eco-suggestions';


function ecoOptionId(eco: string): string {
  return `drill-eco-option-${eco}`;
}


function EcoFilterSuggestions({
  suggestions,
  activeIndex,
  onChoose,
}: {
  suggestions: readonly EcoSuggestion[];
  activeIndex: number;
  onChoose: (eco: string) => void;
}) {
  if (suggestions.length === 0) return null;

  return (
    <ul
      id={ECO_LIST_ID}
      role="listbox"
      aria-label={STR.drills.ecoSuggestions}
      className="mt-1 flex max-w-md flex-col overflow-hidden rounded-md border border-border-strong bg-surface-2"
    >
      {suggestions.map((suggestion, index) => (
        <li
          key={suggestion.eco}
          id={ecoOptionId(suggestion.eco)}
          role="option"
          aria-selected={index === activeIndex}
          
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChoose(suggestion.eco)}
          className={cn(
            'flex cursor-pointer list-none items-baseline gap-2 px-3 py-2 text-left text-sm transition-colors',
            index === activeIndex ? 'bg-surface-3 text-ink' : 'text-ink-2 hover:text-ink',
          )}
        >
          <span className="machine text-[13px] font-medium text-ink">{suggestion.eco}</span>
          <span className="min-w-0 truncate">{suggestion.label ?? suggestion.name}</span>
        </li>
      ))}
    </ul>
  );
}


function EcoFilterBody({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const field = useDrillEcoField(value, onChange);

  const active = field.activeIndex >= 0 ? field.suggestions[field.activeIndex] : undefined;

  return (
    <div className="flex flex-col">
      <Input
        id={ECO_INPUT_ID}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={field.onFocus}
        onBlur={field.onBlur}
        onKeyDown={field.onKeyDown}
        placeholder={STR.drills.ecoPlaceholder}
        maxLength={DRILL_ECO_INPUT_MAX_LENGTH}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={ECO_HINT_ID}
        role="combobox"
        aria-expanded={field.open}
        aria-autocomplete="list"
        aria-controls={field.open ? ECO_LIST_ID : undefined}
        aria-activedescendant={active ? ecoOptionId(active.eco) : undefined}
        className="w-full max-w-md"
      />
      {field.open ? (
        <EcoFilterSuggestions
          suggestions={field.suggestions}
          activeIndex={field.activeIndex}
          onChoose={field.choose}
        />
      ) : null}
      <p id={ECO_HINT_ID} className="mt-1 max-w-md text-xs text-ink-2">
        {field.isSearching
          ? `${STR.drills.ecoHint} ${STR.drills.ecoSearching}`
          : STR.drills.ecoHint}
      </p>
      
      {field.invalid ? (
        <p role="status" className="mt-1 max-w-md text-xs text-ink-2">
          {STR.drills.ecoEmpty}
        </p>
      ) : null}
      {value ? (
        <button
          type="button"
          onClick={field.clear}
          className="mt-1 self-start text-xs text-ink-2 transition-colors hover:text-ink"
        >
          {STR.drills.ecoClear}
        </button>
      ) : null}
    </div>
  );
}


export function EcoFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor={ECO_INPUT_ID} className="text-sm font-medium text-ink">
        {STR.drills.ecoLabel}
      </label>
      <EcoFilterBody value={value} onChange={onChange} />
    </div>
  );
}
