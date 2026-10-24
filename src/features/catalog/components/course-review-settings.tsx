import {
  COURSE_QUIZ_TIMINGS,
  DEFAULT_QUIZ_TIMING,
  QUIZ_DEPTH_CHOICES,
  REQUIRED_ATTEMPTS_RANGE,
  type CourseQuizTiming,
  type UserCourseSettings,
} from '@/api/catalog';
import type { ReactNode } from 'react';
import { Segmented } from '@/components/ui/segmented';
import { Switch } from '@/components/ui/switch';
import { Select } from '@/components/ui/select';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';


const DEPTH_FULL = 'full';


function depthLabel(choice: number | null): string {
  if (choice === null) return STR.courseReview.depthFull;
  return `${choice} ${pluralForm(choice, STR.courseReview.depthMovesForms)}`;
}




function SettingCaption({ children }: { children: ReactNode }) {
  return <span className="text-[13px] text-ink-2">{children}</span>;
}
export function CourseReviewSettings({
  requiredAttempts,
  quizTiming,
  quizDepthMoves,
  autoNextRepetition,
  onSave,
  saving,
  saved,
  error,
}: {
  
  requiredAttempts: number;
  
  quizTiming: CourseQuizTiming | null;
  
  quizDepthMoves: number | null;
  
  autoNextRepetition: boolean;
  
  onSave: (patch: Partial<UserCourseSettings>) => void;
  
  saving: boolean;
  
  saved: boolean;
  
  error: boolean;
}) {
  const timing = quizTiming ?? DEFAULT_QUIZ_TIMING;

  return (
    <div className="flex flex-col gap-4">
      
      <h2 className="pr-8 text-[15px] font-semibold tracking-[-0.01em] text-ink">
        {STR.courseReview.settingsSection}
      </h2>

      
      <div className="flex flex-col gap-1.5">
        <SettingCaption>{STR.courseReview.settingsTitle}</SettingCaption>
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
      </div>

      
      <div className="flex flex-col gap-1.5">
        <SettingCaption>{STR.courseReview.timingTitle}</SettingCaption>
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
      </div>

      
      <Select
        label={STR.courseReview.depthTitle}
        className="flex-col items-start gap-1 text-[13px]"
        value={quizDepthMoves === null ? DEPTH_FULL : String(quizDepthMoves)}
        onValueChange={(value) =>
          onSave({ quizDepthMoves: value === DEPTH_FULL ? null : Number(value) })
        }
        options={QUIZ_DEPTH_CHOICES.map((choice) => ({
          value: choice === null ? DEPTH_FULL : String(choice),
          label: depthLabel(choice),
        }))}
      />

      
      <div className="flex flex-col gap-1.5">
        <SettingCaption>{STR.courseReview.autoNextTitle}</SettingCaption>
        <label className="flex items-center gap-2">
          <Switch
            checked={autoNextRepetition}
            onCheckedChange={(checked) => onSave({ autoNextRepetition: checked })}
            aria-label={STR.courseReview.autoNextTitle}
          />
          <span className="text-[13px] text-ink-2">
            {autoNextRepetition ? STR.courseReview.settingsOn : STR.courseReview.settingsOff}
          </span>
        </label>
      </div>

      {error ? (
        <p role="alert" className="text-[13px] text-miss-text">
          {STR.courseReview.settingsError}
        </p>
      ) : saving ? (
        <p role="status" className="text-[13px] text-ink-2">
          {STR.courseReview.settingsSaving}
        </p>
      ) : saved ? (
        <p role="status" className="text-[13px] text-good-text">
          {STR.courseReview.settingsSaved}
        </p>
      ) : null}
    </div>
  );
}
