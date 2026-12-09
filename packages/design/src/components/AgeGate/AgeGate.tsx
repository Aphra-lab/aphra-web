import { useEffect, useId, useState, type ReactNode } from 'react';

import { leaveSite } from '../../consent/leaveSite';
import { useAgeConsent } from '../../consent/useAgeConsent';
import { Envelope } from '../Envelope/Envelope';
import { EnvelopeReveal } from '../EnvelopeReveal/EnvelopeReveal';
import { HealthWarning } from '../HealthWarning/HealthWarning';

export const AGE_DECLARATION =
  "Je déclare sur l'honneur avoir l'âge légal afin de consulter le site aphralab.com selon les lois en vigueur dans mon pays.";

/** How long the INTERDIT stamp stays before the visitor is sent away. */
export const REFUSAL_MS = 1800;

const BUTTON =
  'px-2 py-3 font-mono text-nav text-ink outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ink';

export function GateScreen({
  children,
  labelledBy,
}: {
  children: ReactNode;
  labelledBy?: string;
}) {
  const dialog = labelledBy
    ? { role: 'dialog', 'aria-modal': true, 'aria-labelledby': labelledBy }
    : {};
  return (
    <div
      {...dialog}
      className="flex min-h-screen flex-col items-center justify-center gap-8 bg-black px-4 py-12"
    >
      {children}
      <HealthWarning tone="black" className="text-center" />
    </div>
  );
}

function inkId(raw: string) {
  return `aphra-ink-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

/** Roughens printed edges like a rubber stamp on paper. */
function InkFilter({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <filter
        id={id}
        x="-4%"
        y="-8%"
        width="108%"
        height="116%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.035"
          numOctaves={2}
          seed={11}
          result="wobble"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="wobble"
          scale={1.6}
          xChannelSelector="R"
          yChannelSelector="G"
          result="rough"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves={2}
          seed={4}
          result="grain"
        />
        <feColorMatrix
          in="grain"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  8 0 0 0 -2.2"
          result="specks"
        />
        <feColorMatrix
          in="wobble"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1.2 0 0.4"
          result="pressure"
        />
        <feComposite in="rough" in2="specks" operator="in" result="inked" />
        <feComposite in="inked" in2="pressure" operator="in" />
      </filter>
    </svg>
  );
}

function Refused() {
  const id = inkId(useId());
  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-0 @container flex items-center justify-center mix-blend-multiply"
    >
      <div className="inline-block -rotate-12 border-red text-[14cqw] text-red">
        <div
          style={{ filter: `url(#${id})` }}
          className="border-[0.07em] border-current p-[0.07em] [animation-delay:0ms] motion-safe:animate-stamp-strike"
        >
          <InkFilter id={id} />
          <p className="border-[0.025em] border-current px-[0.35em] pt-[0.16em] pb-[0.1em] font-stamp leading-none font-bold tracking-[0.08em] uppercase">
            INTERDIT
          </p>
        </div>
      </div>
    </div>
  );
}

export interface AgeGateProps {
  children: ReactNode;
  exitUrl?: string;
}

export function AgeGate({ children, exitUrl = 'about:blank' }: AgeGateProps) {
  const { accepted, accept } = useAgeConsent();
  const [revealing, setRevealing] = useState(false);
  const [refused, setRefused] = useState(false);
  const titleId = useId();
  const filterId = inkId(useId());

  useEffect(() => {
    if (!refused) return;
    const timer = window.setTimeout(() => leaveSite(exitUrl), REFUSAL_MS);
    return () => window.clearTimeout(timer);
  }, [refused, exitUrl]);

  if (revealing) {
    return (
      <GateScreen>
        <EnvelopeReveal onDone={() => setRevealing(false)} />
      </GateScreen>
    );
  }
  if (accepted) return <>{children}</>;

  const onYes = () => {
    accept();
    setRevealing(true);
  };

  return (
    <GateScreen labelledBy={titleId}>
      <div className="relative w-full max-w-[min(566px,calc((100dvh-190px)*0.732))]">
        <Envelope state="closed">
          <div
            data-part="age-question"
            style={{ filter: `url(#${filterId})` }}
            className="flex flex-col items-center gap-3 border border-ink px-3 py-2 text-center motion-safe:animate-stamp-strike"
          >
            <InkFilter id={filterId} />
            <p
              id={titleId}
              className="font-mono text-caption text-ink uppercase"
            >
              {AGE_DECLARATION}
            </p>
            <div className="flex gap-12">
              <button
                type="button"
                autoFocus
                disabled={refused}
                onClick={onYes}
                className={BUTTON}
              >
                OUI
              </button>
              <button
                type="button"
                disabled={refused}
                onClick={() => setRefused(true)}
                className={BUTTON}
              >
                NON
              </button>
            </div>
          </div>
        </Envelope>
        {refused && <Refused />}
      </div>
    </GateScreen>
  );
}
