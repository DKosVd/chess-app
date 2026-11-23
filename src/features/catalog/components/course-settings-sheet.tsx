import { TreeStructure, Gear, X } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { LoadingArea } from '@/components/ui/loader';
import { courseExplorerHref } from '@/features/catalog/constants';
import { CourseReviewSettings } from '@/features/catalog/components/course-review-settings';
import { CourseSettingsHelp } from '@/features/catalog/components/course-settings-help';
import { useCourseSettings } from '@/features/catalog/hooks/use-course-settings';
import { useCourseSettingsSheet } from '@/features/catalog/hooks/use-course-settings-sheet';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function CourseSettingsTools({ courseId }: { courseId: string }) {
  const sheet = useCourseSettingsSheet();
  const settings = useCourseSettings(courseId, true);

  return (
    <>
      <div className="flex items-center gap-1 lg:hidden">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={STR.courseReview.settingsSection}
          aria-expanded={sheet.isOpen}
          onClick={sheet.openSheet}
        >
          <Gear aria-hidden="true" className="size-4" />
        </Button>
        <Link
          href={courseExplorerHref(courseId)}
          aria-label={STR.catalog.explorer.openLink}
          className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }))}
        >
          <TreeStructure aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <Dialog open={sheet.isOpen} onOpenChange={sheet.setOpen}>
        <DialogContent
          layer="viewport"
          mobile="fullscreen"
          className="relative w-full max-w-xl items-stretch gap-0 p-5 sm:p-6"
        >
          <DialogClose>
            <Button
              variant="ghost"
              size="icon"
              aria-label={STR.common.close}
              className="absolute top-2 right-2"
            >
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
          <div className="flex flex-col gap-4 pr-10">
            <div className="flex items-start justify-between gap-2">
              <DialogTitle className="text-[19px] leading-tight font-semibold tracking-[-0.01em] text-ink">
                {STR.courseReview.settingsSection}
              </DialogTitle>
              <CourseSettingsHelp />
            </div>
            {settings.requiredAttempts === null ? (
              <LoadingArea />
            ) : (
              <CourseReviewSettings
                requiredAttempts={settings.requiredAttempts}
                quizTiming={settings.quizTiming}
                quizDepthMoves={settings.quizDepthMoves}
                autoNextRepetition={settings.autoNextRepetition}
                onSave={settings.saveSettings}
                saving={settings.settingsSaving}
                saved={settings.settingsSaved}
                error={settings.settingsError}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
