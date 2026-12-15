import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { EmailGender } from '@/api/auth';
import { useProfilePatch } from './use-profile-patch';
import { useProfileStore } from './profile-store';
import { LEGAL } from '@/ui/legal';

interface PersonalDataValues {
  lastName: string;
  firstName: string;
  middleName: string;
  gender: '' | EmailGender;
  birthDate: string;
  advertisingConsent: boolean;
  promotionConsent: boolean;
}


export function usePersonalDataForm() {
  const profile = useProfileStore((state) => state.profile);
  const { save, saveState } = useProfilePatch();
  const [initialized, setInitialized] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm<PersonalDataValues>({
    defaultValues: {
      lastName: '',
      firstName: '',
      middleName: '',
      gender: '',
      birthDate: '',
      advertisingConsent: false,
      promotionConsent: false,
    },
  });

  useEffect(() => {
    if (!profile || initialized) return;
    reset({
      lastName: profile.lastName ?? '',
      firstName: profile.firstName ?? '',
      middleName: profile.middleName ?? '',
      gender: (profile.gender as EmailGender | null | undefined) ?? '',
      birthDate: profile.birthDate ?? '',
      
      
      advertisingConsent: profile.advertisingConsent ?? false,
      promotionConsent: profile.promotionConsent ?? false,
    });
    setInitialized(true);
  }, [profile, initialized, reset]);

  const onSubmit = handleSubmit(async (values) => {
    await save(
      {
        lastName: values.lastName.trim() || null,
        firstName: values.firstName.trim() || null,
        middleName: values.middleName.trim() || null,
        ...(values.gender ? { gender: values.gender } : {}),
        birthDate: values.birthDate || null,
        advertisingConsent: values.advertisingConsent,
        promotionConsent: values.promotionConsent,
        consentRevision: LEGAL.revision,
      },
      () => undefined,
    );
  });

  return {
    register,
    onSubmit,
    isSubmitting,
    saveState,
    gender: watch('gender'),
    setGender: (gender: string) => setValue('gender', gender as EmailGender | ''),
    advertisingConsent: watch('advertisingConsent'),
    promotionConsent: watch('promotionConsent'),
  };
}
