import { useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { profileApi, type UpdateProfileRequest } from '@/api/profile';
import { useProfileStore } from './profile-store';


export function useProfilePatch(): {
  
  save: (body: UpdateProfileRequest, optimistic: () => void) => Promise<boolean>;
  
  saveState: ProfileSaveState;
} {
  const setProfile = useProfileStore((s) => s.setProfile);

  const { mutateAsync, isPending, isError, isSuccess } = useMutation({
    mutationFn: (body: UpdateProfileRequest) => profileApi.updateProfile(body),
    
    onSuccess: setProfile,
    onError: () => {
      
      
      void profileApi
        .get()
        .then(setProfile)
        .catch(() => undefined);
    },
  });

  const save = useCallback(
    async (body: UpdateProfileRequest, optimistic: () => void): Promise<boolean> => {
      optimistic();
      try {
        await mutateAsync(body);
        return true;
      } catch {
        
        return false;
      }
    },
    [mutateAsync],
  );

  return { save, saveState: profileSaveState(isPending, isError, isSuccess) };
}


export type ProfileSaveState = 'idle' | 'saving' | 'saved' | 'error';


export function profileSaveState(
  pending: boolean,
  error: boolean,
  success: boolean,
): ProfileSaveState {
  if (pending) return 'saving';
  if (error) return 'error';
  if (success) return 'saved';
  return 'idle';
}
