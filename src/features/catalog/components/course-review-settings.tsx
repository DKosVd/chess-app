import {
  COURSE_QUIZ_TIMINGS,
  DEFAULT_QUIZ_TIMING,
  QUIZ_DEPTH_CHOICES,
  REQUIRED_ATTEMPTS_RANGE,
  type CourseQuizTiming,
  type UserCourseSettings,
} from '@/api/catalog';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';


const DEPTH_FULL = 'full';


function depthLabel(choice: number | null): string {
  if (choice === null) return STR.courseReview.depthFull;
  return `${choice} ${pluralForm(choice, STR.courseReview.depthMovesForms)}`;
}


export function CourseReviewSettings({
  requiredAttempts,
  quizTiming,
  quizDepthMoves,
  onSave,
  saved,
  error,
}: {
  
  requiredAttempts: number;
  
  quizTiming: CourseQuizTiming | null;
  
  quizDepthMoves: number | null;
  
  onSave: (patch: Partial<UserCourseSettings>) => void;
  
  saved: boolean;
  
  error: boolean;
}) {
  const timing = quizTiming ?? DEFAULT_QUIZ_TIMING;

  return (
    <div className="flex flex-col gap-4">
      
      <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
        {STR.courseReview.settingsSection}
      </h2>

      
      <div className="flex flex-col gap-2">
        <Segmented
          label={STR.courseReview.settingsTitle}
          size="sm"
          value={String(requiredAttempts)}
          onChange={(value) => onSave({ requiredAttempts: Number(value) })}
          options={REQUIRED_ATTEMPTS_RANGE.map((count) => ({
            value: String(count),
            label: String(count),
          }))}
        />
        <p className="max-w-[68ch] text-[13px] text-ink-3">{STR.courseReview.settingsHint}</p>
      </div>

      
      <div className="flex flex-col gap-2">
        <Segmented
          label={STR.courseReview.timingTitle}
          size="sm"
          value={timing}
          onChange={(value) => onSave({ quizTiming: value as CourseQuizTiming })}
          options={COURSE_QUIZ_TIMINGS.map((value) => ({
            value,
            label: STR.courseReview.timingOptions[value],
          }))}
        />
        <p className="max-w-[68ch] text-[13px] text-ink-3">{STR.courseReview.timingHint}</p>
      </div>

      
      <div className="flex flex-col gap-2">
        <Select
          label={STR.courseReview.depthTitle}
          value={quizDepthMoves === null ? DEPTH_FULL : String(quizDepthMoves)}
          onValueChange={(value) =>
            onSave({ quizDepthMoves: value === DEPTH_FULL ? null : Number(value) })
          }
          options={QUIZ_DEPTH_CHOICES.map((choice) => ({
            value: choice === null ? DEPTH_FULL : String(choice),
            label: depthLabel(choice),
          }))}
        />
        <p className="max-w-[68ch] text-[13px] text-ink-3">{STR.courseReview.depthHint}</p>
      </div>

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
