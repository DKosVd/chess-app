import { Copy } from '@phosphor-icons/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { copyToClipboard } from '@/lib/clipboard';
import { useReferral } from '@/features/referrals/hooks/use-referral';
import { STR } from '@/ui/strings';


export function ReferralCard() {
  const referral = useReferral();
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copy() {
    if (!referral.data) return;
    try {
      await copyToClipboard(referral.data.url);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.referrals.title}</CardTitle>
        <CardDescription>{STR.referrals.hint}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {referral.isLoading ? (
          <p className="text-sm text-ink-2">{STR.referrals.loading}</p>
        ) : referral.isError || !referral.data ? (
          <p role="alert" className="text-sm text-miss-text">
            {STR.referrals.error}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 break-all rounded-md border border-border bg-surface-2 px-2.5 py-2 text-[13px] text-ink">
                {referral.data.url}
              </code>
              <Button type="button" size="sm" variant="outline" onClick={() => void copy()}>
                <Copy aria-hidden="true" />
                {copyState === 'copied' ? STR.referrals.copied : STR.referrals.copy}
              </Button>
            </div>
            {copyState === 'failed' ? (
              <p role="alert" className="text-xs text-miss-text">
                {STR.referrals.copyError}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-2">
              <span>
                {STR.referrals.registered}:{' '}
                <span className="figure text-ink">{referral.data.registeredCount}</span>
              </span>
              <span>
                {STR.referrals.qualified}:{' '}
                <span className="figure text-ink">{referral.data.qualifiedCount}</span>
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
