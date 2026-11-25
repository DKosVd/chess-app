import { COURSE_KINDS, type CourseFilters, type CourseKind } from '@/api/catalog';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { courseKindLabel } from '@/features/catalog/constants';
import { STR } from '@/ui/strings';


const PREMIUM_KEYS = { all: undefined, free: false, paid: true } as const;
const PROGRESS_KEYS = { all: undefined, started: true, fresh: false } as const;

type PremiumKey = keyof typeof PREMIUM_KEYS;
type ProgressKey = keyof typeof PROGRESS_KEYS;

function premiumKey(premium: boolean | undefined): PremiumKey {
  if (premium === true) return 'paid';
  if (premium === false) return 'free';
  return 'all';
}

function progressKey(inProgress: boolean | undefined): ProgressKey {
  if (inProgress === true) return 'started';
  if (inProgress === false) return 'fresh';
  return 'all';
}


export function CourseFilterBar({
  filters,
  onChange,
  showPremium = true,
}: {
  filters: CourseFilters;
  onChange: (next: CourseFilters) => void;
  
  showPremium?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={STR.catalog.filtersLabel}
      className="flex flex-wrap items-center gap-x-5 gap-y-3"
    >
      {showPremium ? (
        <Segmented
          label={STR.catalog.filterPremium}
          size="sm"
          value={premiumKey(filters.premium)}
          onChange={(key) => onChange({ ...filters, premium: PREMIUM_KEYS[key] })}
          options={[
            { value: 'all', label: STR.catalog.filterPremiumAll },
            { value: 'free', label: STR.catalog.filterPremiumFree },
            { value: 'paid', label: STR.catalog.filterPremiumPaid },
          ]}
        />
      ) : null}

      <Select
        label={STR.catalog.filterKind}
        
        labelHidden
        value={filters.kind ?? ''}
        onValueChange={(value) =>
          onChange({ ...filters, kind: (value || undefined) as CourseKind | undefined })
        }
        options={[
          { value: '', label: STR.catalog.filterKindAll },
          
          
          ...COURSE_KINDS.map((kind) => ({ value: kind, label: courseKindLabel(kind) })),
        ]}
      />

      <Segmented
        label={STR.catalog.filterProgress}
        size="sm"
        value={progressKey(filters.inProgress)}
        onChange={(key) => onChange({ ...filters, inProgress: PROGRESS_KEYS[key] })}
        options={[
          { value: 'all', label: STR.catalog.filterProgressAll },
          { value: 'started', label: STR.catalog.filterProgressStarted },
          { value: 'fresh', label: STR.catalog.filterProgressFresh },
        ]}
      />
    </div>
  );
}
