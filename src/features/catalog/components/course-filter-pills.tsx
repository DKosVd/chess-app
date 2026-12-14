import { CaretDown, Check, SlidersHorizontal } from '@phosphor-icons/react';
import { COURSE_KINDS, type CourseFilters, type CourseKind } from '@/api/catalog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CourseFilterBar } from '@/features/catalog/components/course-filter-bar';
import {
  COURSE_PILL,
  COURSE_PILL_ACTIVE,
  COURSE_PILL_IDLE,
  COURSE_PILL_OPTION,
  COURSE_PILL_OPTION_ACTIVE,
  COURSE_PILL_OPTION_IDLE,
  courseKindLabel,
  hasCourseFilters,
} from '@/features/catalog/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function CourseFilterPills({
  filters,
  onChange,
  showPremium = true,
}: {
  filters: CourseFilters;
  onChange: (next: CourseFilters) => void;
  
  showPremium?: boolean;
}) {
  const narrowed = hasCourseFilters(filters);

  return (
    <div
      role="group"
      aria-label={STR.catalog.filtersLabel}
      
      
      className="flex items-center gap-1 max-sm:w-full max-sm:overflow-x-auto max-sm:pb-1"
    >
      
      <button
        type="button"
        aria-pressed={!narrowed}
        onClick={() => onChange({})}
        className={cn(COURSE_PILL, narrowed ? COURSE_PILL_IDLE : COURSE_PILL_ACTIVE)}
      >
        {STR.catalog.filtersAll}
      </button>

      {showPremium ? (
        <FilterPillMenu
          axis={STR.catalog.filterPremiumFree}
          value={filters.premium === undefined ? '' : String(filters.premium)}
          options={[
            { value: '', label: STR.catalog.filterPremiumAll },
            { value: 'false', label: STR.catalog.filterPremiumFree },
            { value: 'true', label: STR.catalog.filterPremiumPaid },
          ]}
          onSelect={(value) =>
            onChange({ ...filters, premium: value === '' ? undefined : value === 'true' })
          }
        />
      ) : null}

      <FilterPillMenu
        axis={STR.catalog.filterProgressStarted}
        value={filters.inProgress === undefined ? '' : String(filters.inProgress)}
        options={[
          { value: '', label: STR.catalog.filterProgressAll },
          { value: 'true', label: STR.catalog.filterProgressStarted },
          { value: 'false', label: STR.catalog.filterProgressFresh },
        ]}
        onSelect={(value) =>
          onChange({ ...filters, inProgress: value === '' ? undefined : value === 'true' })
        }
      />

      <FilterPillMenu
        axis={STR.catalog.filtersKinds}
        value={filters.kind ?? ''}
        options={[
          { value: '', label: STR.catalog.filterKindAll },
          
          
          ...COURSE_KINDS.map((kind) => ({ value: kind, label: courseKindLabel(kind) })),
        ]}
        onSelect={(value) =>
          onChange({ ...filters, kind: (value || undefined) as CourseKind | undefined })
        }
      />

      
      <FilterPillDialog filters={filters} onChange={onChange} showPremium={showPremium} />
    </div>
  );
}


interface PillOption {
  value: string;
  label: string;
}


function FilterPillMenu({
  axis,
  options,
  value,
  onSelect,
}: {
  
  axis: string;
  options: readonly PillOption[];
  value: string;
  onSelect: (value: string) => void;
}) {
  const selected = options.find((option) => option.value === value);
  
  
  const narrowed = value !== '' && selected !== undefined;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(COURSE_PILL, narrowed ? COURSE_PILL_ACTIVE : COURSE_PILL_IDLE)}
        >
          <span className="truncate">{narrowed ? selected.label : axis}</span>
          <CaretDown aria-hidden="true" className="size-6 shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto min-w-44 p-1.5">
        <ul role="menu" aria-label={axis} className="flex flex-col gap-0.5">
          {options.map((option) => {
            const checked = option.value === value;
            return (
              <li key={option.value} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={checked}
                  onClick={() => onSelect(option.value)}
                  className={cn(
                    COURSE_PILL_OPTION,
                    checked ? COURSE_PILL_OPTION_ACTIVE : COURSE_PILL_OPTION_IDLE,
                  )}
                >
                  <span className="min-w-0 truncate">{option.label}</span>
                  {checked ? (
                    <Check aria-hidden="true" className="size-4 shrink-0 text-accent-text" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}


function FilterPillDialog({
  filters,
  onChange,
  showPremium,
}: {
  filters: CourseFilters;
  onChange: (next: CourseFilters) => void;
  showPremium: boolean;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className={cn(COURSE_PILL, COURSE_PILL_IDLE)}>
          {STR.catalog.filtersButton}
          <SlidersHorizontal aria-hidden="true" className="size-6 shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={STR.catalog.filtersLabel}
        className="w-auto max-w-[min(26rem,90vw)] p-4"
      >
        <CourseFilterBar filters={filters} onChange={onChange} showPremium={showPremium} />
      </PopoverContent>
    </Popover>
  );
}
