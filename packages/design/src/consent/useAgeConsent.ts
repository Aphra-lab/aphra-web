import { useCallback, useState } from 'react';

export const AGE_CONSENT_KEY = 'aphra.age-consent';

function readConsent() {
  try {
    return window.localStorage.getItem(AGE_CONSENT_KEY) !== null;
  } catch {
    return false;
  }
}

function writeConsent() {
  try {
    window.localStorage.setItem(AGE_CONSENT_KEY, new Date().toISOString());
  } catch {
    // Storage blocked: consent lasts for this visit only.
  }
}

export interface AgeConsentOptions {
  /** false asks again on every arrival: nothing is read from or kept in storage. */
  remember?: boolean;
}

export function useAgeConsent({ remember = true }: AgeConsentOptions = {}) {
  const [accepted, setAccepted] = useState(() => remember && readConsent());
  const accept = useCallback(() => {
    if (remember) writeConsent();
    setAccepted(true);
  }, [remember]);
  return { accepted, accept };
}
