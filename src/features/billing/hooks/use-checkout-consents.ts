import { useState } from 'react';

export interface CheckoutConsentsView {
  
  offerAccepted: boolean;
  
  personalDataAccepted: boolean;
  
  ready: boolean;
  setOfferAccepted: (value: boolean) => void;
  setPersonalDataAccepted: (value: boolean) => void;
}


export function useCheckoutConsents(): CheckoutConsentsView {
  const [offerAccepted, setOfferAccepted] = useState(false);
  const [personalDataAccepted, setPersonalDataAccepted] = useState(false);

  return {
    offerAccepted,
    personalDataAccepted,
    ready: offerAccepted && personalDataAccepted,
    setOfferAccepted,
    setPersonalDataAccepted,
  };
}
