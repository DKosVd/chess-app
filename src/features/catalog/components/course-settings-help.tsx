import { Question } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { STR } from '@/ui/strings';
import { useCourseSettingsHelp } from '@/features/catalog/hooks/use-course-settings-help';


export function CourseSettingsHelp() {
  const help = useCourseSettingsHelp();

  return (
    <Popover open={help.open} onOpenChange={help.onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={STR.courseReview.settingsHelpTitle}
          className="size-7 text-ink-3 hover:text-ink"
          {...help.triggerProps}
        >
          <Question aria-hidden="true" className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={STR.courseReview.settingsHelpTitle}
        className="flex w-64 flex-col gap-2"
        {...help.contentProps}
      >
        <p className="text-[13px] font-medium text-ink">{STR.courseReview.settingsHelpTitle}</p>
        <dl className="flex flex-col gap-2">
          <div>
            <dt className="text-[13px] text-ink-2">{STR.courseReview.settingsTitle}</dt>
            <dd className="text-[12px] text-ink-3">{STR.courseReview.settingsHint}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-2">{STR.courseReview.timingTitle}</dt>
            <dd className="text-[12px] text-ink-3">{STR.courseReview.timingHint}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-2">{STR.courseReview.depthTitle}</dt>
            <dd className="text-[12px] text-ink-3">{STR.courseReview.depthHint}</dd>
          </div>
        </dl>
      </PopoverContent>
    </Popover>
  );
}
