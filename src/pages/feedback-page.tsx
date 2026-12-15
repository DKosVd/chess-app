import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/ui/page-header';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { FeedbackType } from '@/api/feedback';
import { useFeedbackForm } from '@/features/feedback/hooks/use-feedback-form';
import { ConsentSentence } from '@/features/legal/components/consent-sentence';
import { STR } from '@/ui/strings';

const TYPE_OPTIONS: { value: FeedbackType; label: string }[] = [
  { value: 'PAYMENT', label: STR.feedback.types.payment },
  { value: 'CRITICAL', label: STR.feedback.types.critical },
  { value: 'BUG', label: STR.feedback.types.bug },
  { value: 'SUGGESTION', label: STR.feedback.types.suggestion },
  { value: 'COMPLAINT', label: STR.feedback.types.complaint },
  { value: 'OTHER', label: STR.feedback.types.other },
];

function FeedbackBody() {
  const form = useFeedbackForm();

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle as="h2">{STR.feedback.formTitle}</CardTitle>
        <CardDescription>{STR.feedback.formHint}</CardDescription>
      </CardHeader>
      <CardContent>
        {form.status ? (
          <p
            role="status"
            className="mb-4 rounded-md border border-good-edge bg-good-soft px-3 py-2 text-sm text-good-text"
          >
            {form.status === 'SKIPPED' ? STR.feedback.skipped : STR.feedback.sent}
          </p>
        ) : null}

        <form onSubmit={form.onSubmit} className="flex flex-col gap-4" noValidate>
          <Select
            label={STR.feedback.typeLabel}
            value={form.type}
            onValueChange={(value) => form.setType(value as FeedbackType)}
            options={TYPE_OPTIONS}
          />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="feedback-message">{STR.feedback.messageLabel}</Label>
            <Textarea
              id="feedback-message"
              rows={7}
              aria-invalid={form.errors.message ? true : undefined}
              aria-describedby={form.errors.message ? 'feedback-message-error' : undefined}
              {...form.register('message', form.messageRules)}
            />
            {form.errors.message?.message ? (
              <p id="feedback-message-error" role="alert" className="text-sm text-miss-text">
                {form.errors.message.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="feedback-contact">{STR.feedback.contactLabel}</Label>
            <Input
              id="feedback-contact"
              type="text"
              autoComplete="email"
              maxLength={200}
              {...form.register('contact')}
            />
            <p className="text-[15px] text-ink-3">{STR.feedback.contactHint}</p>
          </div>

          
          <div className="flex flex-col gap-1.5">
            <label className="flex items-start gap-2 text-[15px] text-ink-2">
              <input
                type="checkbox"
                className="mt-0.5 size-4 shrink-0 accent-accent"
                aria-invalid={form.errors.personalDataConsent ? true : undefined}
                aria-describedby={
                  form.errors.personalDataConsent ? 'feedback-consent-error' : undefined
                }
                {...form.register('personalDataConsent', form.consentRules)}
              />
              <span>
                <ConsentSentence
                  template={STR.legal.consents.personalData.template}
                  links={{
                    link: {
                      id: 'feedbackConsent',
                      text: STR.legal.consents.personalData.link,
                    },
                    policy: { id: 'privacy', text: STR.legal.consents.personalData.policy },
                  }}
                />
              </span>
            </label>
            {form.errors.personalDataConsent?.message ? (
              <p id="feedback-consent-error" role="alert" className="text-sm text-miss-text">
                {form.errors.personalDataConsent.message}
              </p>
            ) : null}
          </div>

          {form.serverError ? (
            <p role="alert" className="text-sm text-miss-text">
              {form.serverError}
            </p>
          ) : null}

          <Button type="submit" className="self-start" loading={form.isSubmitting}>
            {STR.feedback.submit}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}


export function FeedbackPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={STR.feedback.title} description={STR.feedback.lead} />
      <FeedbackBody />
    </div>
  );
}
