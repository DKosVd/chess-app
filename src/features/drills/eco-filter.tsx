import { Input } from '@/components/ui/input';
import { STR } from '@/ui/strings';
import type { EcoSuggestion } from './eco-suggestions';
import { DRILL_ECO_INPUT_MAX_LENGTH } from './constants';
import { useDrillEcoField } from './use-drill-eco-field';




const ECO_INPUT_ID = 'drill-eco';
const ECO_HINT_ID = 'drill-eco-hint';
const ECO_LIST_ID = 'drill-eco-suggestions';


function EcoFilterSuggestions({
  suggestions,
  onChoose,
}: {
  suggestions: readonly EcoSuggestion[];
  onChoose: (eco: string) => void;
}) {
  if (suggestions.length === 0) return null;

  return (
    <ul
      id={ECO_LIST_ID}
      aria-label={STR.drills.ecoSuggestions}
      className="mt-1 flex max-w-md flex-col overflow-hidden rounded-md border border-border-strong bg-surface-2"
    >
      {suggestions.map((suggestion) => (
        <li key={suggestion.eco} className="list-none">
          <button
            type="button"
            
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onChoose(suggestion.eco)}
            className="flex w-full items-baseline gap-2 px-3 py-2 text-left text-sm text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink"
          >
            <span className="machine text-[13px] font-medium text-ink">{suggestion.eco}</span>
            <span className="min-w-0 truncate">{suggestion.label ?? suggestion.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}


function EcoFilterBody({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const field = useDrillEcoField(value, onChange);

  return (
    <div className="flex flex-col">
      <Input
        id={ECO_INPUT_ID}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={field.onFocus}
        onBlur={field.onBlur}
        placeholder={STR.drills.ecoPlaceholder}
        maxLength={DRILL_ECO_INPUT_MAX_LENGTH}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={ECO_HINT_ID}
        aria-controls={field.open ? ECO_LIST_ID : undefined}
        className="w-full max-w-md"
      />
      {field.open ? (
        <EcoFilterSuggestions suggestions={field.suggestions} onChoose={field.choose} />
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
