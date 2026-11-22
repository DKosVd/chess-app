import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { EmailGender } from '@/api/auth';
import { useProfilePatch } from './use-profile-patch';
import { useProfileStore } from './profile-store';
import { STR } from '@/ui/strings';

interface PersonalDataValues {
  lastName: string;
  firstName: string;
  middleName: string;
  gender: '' | EmailGender;
  birthDate: string;
  personalDataConsent: boolean;
  advertisingConsent: boolean;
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
    formState: { errors, isSubmitting },
  } = useForm<PersonalDataValues>({
    defaultValues: {
      lastName: '',
      firstName: '',
      middleName: '',
      gender: '',
      birthDate: '',
      personalDataConsent: false,
      advertisingConsent: false,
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
      personalDataConsent: profile.personalDataConsent ?? false,
      advertisingConsent: profile.advertisingConsent ?? false,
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
        personalDataConsent: values.personalDataConsent,
        advertisingConsent: values.advertisingConsent,
      },
      () => undefined,
    );
  });

  return {
    register,
    onSubmit,
    errors,
    isSubmitting,
    saveState,
    gender: watch('gender'),
    setGender: (gender: string) => setValue('gender', gender as EmailGender | ''),
    personalDataConsent: watch('personalDataConsent'),
    advertisingConsent: watch('advertisingConsent'),
    consentRules: { required: STR.profile.personalData.errorConsent } as const,
  };
}
