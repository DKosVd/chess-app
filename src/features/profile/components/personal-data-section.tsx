import { UserCircle } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { SettingSection } from '@/features/board-prefs/components/setting-row';
import { ConsentSentence } from '@/features/legal/components/consent-sentence';
import { usePersonalDataForm } from '@/features/profile/hooks/use-personal-data-form';
import type { ProfileSaveState } from '@/features/profile/hooks/use-profile-patch';
import { STR } from '@/ui/strings';

const GENDER_OPTIONS = [
  { value: '', label: STR.profile.personalData.genderUnset },
  { value: 'MALE', label: STR.profile.personalData.genders.male },
  { value: 'FEMALE', label: STR.profile.personalData.genders.female },
  { value: 'OTHER', label: STR.profile.personalData.genders.other },
];

function SaveStatus({ state }: { state: ProfileSaveState }) {
  if (state === 'idle') return null;
  if (state === 'error') {
    return (
      <p role="alert" className="text-xs text-miss-text">
        {STR.common.saveError}
      </p>
    );
  }
  return (
    <p role="status" className="text-xs text-ink-2">
      {state === 'saving' ? STR.common.saving : STR.common.saved}
    </p>
  );
}


export function PersonalDataSection() {
  const form = usePersonalDataForm();

  return (
    <SettingSection title={STR.profile.personalData.title}>
      <form onSubmit={form.onSubmit} className="flex flex-col gap-4 py-3" noValidate>
        <p className="flex items-start gap-2 text-xs text-ink-2">
          <UserCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {STR.profile.personalData.hint}
        </p>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-last-name">{STR.profile.personalData.lastName}</Label>
            <Input
              id="profile-last-name"
              autoComplete="family-name"
              {...form.register('lastName')}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-first-name">{STR.profile.personalData.firstName}</Label>
            <Input
              id="profile-first-name"
              autoComplete="given-name"
              {...form.register('firstName')}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-middle-name">{STR.profile.personalData.middleName}</Label>
            <Input
              id="profile-middle-name"
              autoComplete="additional-name"
              {...form.register('middleName')}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Select
              label={STR.profile.personalData.gender}
              value={form.gender}
              onValueChange={form.setGender}
              options={GENDER_OPTIONS}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-birth-date">{STR.profile.personalData.birthDate}</Label>
            <Input
              id="profile-birth-date"
              type="date"
              autoComplete="bday"
              max={new Date().toISOString().slice(0, 10)}
              {...form.register('birthDate')}
            />
          </div>
        </div>

        <label className="flex items-start gap-2 text-[15px] text-ink-2">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-accent"
            {...form.register('advertisingConsent')}
          />
          <span>
            <ConsentSentence
              template={STR.legal.consents.advertising.template}
              links={{
                link: {
                  id: 'advertisingConsent',
                  text: STR.legal.consents.advertising.link,
                },
              }}
            />
          </span>
        </label>
        <label className="flex items-start gap-2 text-[15px] text-ink-2">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-accent"
            {...form.register('promotionConsent')}
          />
          <span>
            <ConsentSentence
              template={STR.legal.consents.promotion.template}
              links={{
                link: {
                  id: 'promotionConsent',
                  text: STR.legal.consents.promotion.link,
                },
                policy: { id: 'privacy', text: STR.legal.consents.promotion.policy },
              }}
            />
          </span>
        </label>
        <p className="text-[15px] text-ink-2">{STR.profile.personalData.consentNote}</p>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" loading={form.isSubmitting}>
            {STR.common.save}
          </Button>
          <SaveStatus state={form.saveState} />
        </div>
      </form>
    </SettingSection>
  );
}
