import { useState } from 'react';
import { profileApi } from '@/api/profile';
import { promoApi, type PromoQuote } from '@/api/promo';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { STR } from '@/ui/strings';


export function usePromoCode() {
  const [code, setCode] = useState('');
  const [quote, setQuote] = useState<PromoQuote | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const input = { code: code.trim(), target: 'SUBSCRIPTION' as const, planTier: 'LITE' as const };

  async function validate() {
    if (!code.trim()) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await promoApi.validate(input);
      setQuote(result);
      setMessage(result.valid ? null : (result.reason ?? STR.billing.promoInvalid));
    } catch {
      setQuote(null);
      setMessage(STR.billing.promoError);
    } finally {
      setBusy(false);
    }
  }

  async function redeem() {
    if (!quote?.valid) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await promoApi.redeem(input);
      setQuote(null);
      setCode('');
      setMessage(
        result.days > 0
          ? `${STR.billing.promoAppliedDays} ${result.days}`
          : STR.billing.promoApplied,
      );
      
      
      void profileApi
        .get()
        .then((profile) => useProfileStore.getState().setProfile(profile))
        .catch(() => undefined);
    } catch (err) {
      setMessage(
        err instanceof ApiError && err.status === HTTP_STATUS.BAD_REQUEST
          ? STR.billing.promoInvalid
          : STR.billing.promoError,
      );
    } finally {
      setBusy(false);
    }
  }

  return {
    code,
    setCode: (value: string) => {
      setCode(value);
      setQuote(null);
      setMessage(null);
    },
    quote,
    busy,
    message,
    validate,
    redeem,
  };
}
