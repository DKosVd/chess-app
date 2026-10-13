import { REQUIRED_ATTEMPTS_RANGE } from '@/api/catalog';
import { Segmented } from '@/components/ui/segmented';
import { STR } from '@/ui/strings';


export function CourseReviewSettings({
  requiredAttempts,
  onSave,
  saved,
  error,
}: {
  
  requiredAttempts: number;
  
  onSave: (requiredAttempts: number) => void;
  
  saved: boolean;
  
  error: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      
      <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
        {STR.courseReview.settingsSection}
      </h2>
      <Segmented
        label={STR.courseReview.settingsTitle}
        size="sm"
        value={String(requiredAttempts)}
        onChange={(value) => onSave(Number(value))}
        options={REQUIRED_ATTEMPTS_RANGE.map((count) => ({
          value: String(count),
          label: String(count),
        }))}
      />
      <p className="max-w-[68ch] text-[13px] text-ink-3">{STR.courseReview.settingsHint}</p>
      {error ? (
        <p role="alert" className="text-[13px] text-miss-text">
          {STR.courseReview.settingsError}
        </p>
      ) : saved ? (
        <p role="status" className="text-[13px] text-good-text">
          {STR.courseReview.settingsSaved}
        </p>
      ) : null}
    </div>
  );
}
