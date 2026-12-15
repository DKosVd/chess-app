import type { CheckoutConsentsView } from '@/features/billing/hooks/use-checkout-consents';
import { ConsentSentence } from '@/features/legal/components/consent-sentence';
import { STR } from '@/ui/strings';


export function CheckoutConsents({ consents }: { consents: CheckoutConsentsView }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-start gap-2 text-[15px] text-ink-2">
        <input
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 accent-accent"
          checked={consents.offerAccepted}
          onChange={(event) => consents.setOfferAccepted(event.target.checked)}
        />
        <span>
          <ConsentSentence
            template={STR.legal.consents.offer.template}
            links={{
              link: { id: 'offer', text: STR.legal.consents.offer.link },
            }}
          />
        </span>
      </label>
      <label className="flex items-start gap-2 text-[15px] text-ink-2">
        <input
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 accent-accent"
          checked={consents.personalDataAccepted}
          onChange={(event) => consents.setPersonalDataAccepted(event.target.checked)}
        />
        <span>
          <ConsentSentence
            template={STR.legal.consents.personalData.template}
            links={{
              link: { id: 'orderConsent', text: STR.legal.consents.personalData.link },
              policy: { id: 'privacy', text: STR.legal.consents.personalData.policy },
            }}
          />
        </span>
      </label>
    </div>
  );
}
