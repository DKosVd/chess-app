import { useCallback, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/api/auth';
import { useAuth } from '@/features/auth/hooks/use-auth';


export function useDeleteAccount() {
  const { logout } = useAuth();
  const [asking, setAsking] = useState(false);

  const mutation = useMutation({
    mutationFn: () => authApi.deleteAccount(),
    onSuccess: () => {
      setAsking(false);
      
      void logout();
    },
  });

  return {
    
    asking,
    ask: useCallback(() => setAsking(true), []),
    cancel: useCallback(() => setAsking(false), []),
    confirm: useCallback(() => {
      setAsking(false);
      mutation.mutate();
    }, [mutation]),
    
    isDeleting: mutation.isPending,
    
    failed: mutation.isError,
  };
}
