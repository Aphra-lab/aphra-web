import type { ReactNode } from 'react';

import { PenCircle, RingedWord, type PenStroke } from '@aphralab/design';

import { PageShell } from '../components/PageShell';
import { PLAN_TOP, at, line } from '../utils/plan';

const PHONE = '06 24 51 14 04';
const EMAIL = 'contact@aphralab.com';

/** A contact detail circled with a pen, as Clément drew it on the plan. */
function Circled({
  href,
  stroke,
  className,
  children,
}: {
  href: string;
  stroke: PenStroke;
  /** Where the stroke starts, from the first letter. */
  className: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="relative inline-block [--u:calc(0.62*1em/15)] xl:[--u:calc(1em/22)] leading-[0.92] font-medium whitespace-nowrap outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      {children}
      <PenCircle stroke={stroke} className={`absolute ${className}`} />
    </a>
  );
}

/** The line breaks of the plan; phones wrap on their own. */
function Break() {
  return (
    <>
      {' '}
      <br className="hidden xl:inline" />
    </>
  );
}

export default function Contact() {
  return (
    <PageShell
      title="Contact"
      height={845}
      fit={1480}
      oneScreen
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-[clamp(0.5rem,calc((100dvh-500px)/9),1rem)] py-2 md:grid md:grid-cols-2 md:items-center md:gap-12 xl:flex-none [--u:0.7px] xl:block xl:max-w-none [--min:13px] xl:[--u:min(1px,calc(100.1vw/1480),calc((100dvh-13rem)/845))]"
    >
      <div className="flex flex-col gap-[clamp(0.5rem,calc((100dvh-500px)/9),1rem)] font-mono text-[clamp(0.75rem,calc((100dvh-97px)/38),0.9375rem)]/[1.1675] font-light md:gap-8 md:text-body xl:contents">
        <div className="plan-at" style={at(268.4, 382 - PLAN_TOP)}>
          <RingedWord
            as="h2"
            className="gap-[calc(1.4*var(--u))] md:text-[calc(32.6*var(--u))]"
          >
            Contact
          </RingedWord>
        </div>
        <p
          className="plan-at plan-text xl:whitespace-nowrap"
          style={line(267.8, 501 - PLAN_TOP, 22, 20.25)}
        >
          Si vous voulez en savoir un peu plus ou alors
          <Break />
          déguster nos créations, vous pouvez contacter
          <Break />
          Eliott Chirin, fondateur mais avant tout
          <Break />
          consommateur d’Aphra.
        </p>
        <p
          className="plan-at plan-text leading-loose xl:whitespace-nowrap"
          style={line(267.8, 611.8 - PLAN_TOP, 22, 20.25)}
        >
          Son numéro de téléphone :{' '}
          <Circled
            href={`tel:+33${PHONE.replace(/\s/g, '').slice(1)}`}
            stroke="short"
            className="top-[calc(-7.2*var(--u))] left-[calc(-12.1*var(--u))]"
          >
            <span className="[word-spacing:-0.47em]">{PHONE}</span>
          </Circled>
          <br />
          Son mail est :{' '}
          <Circled
            href={`mailto:${EMAIL}`}
            stroke="long"
            className="top-[calc(-2.7*var(--u))] left-[calc(-10.1*var(--u))]"
          >
            {EMAIL}
          </Circled>
        </p>
      </div>
      {/* The picture takes the height the text leaves, whatever the screen. */}
      <div
        className="plan-at relative min-h-28 flex-1 md:h-full"
        style={at(1061.2, 206.4 - PLAN_TOP, 539.2, 787.5)}
      >
        <img
          src="/images/contact-citron.webp"
          width={669}
          height={977}
          alt="Un homme en costume beige, la tête cachée par un citron à lunettes de soleil, lit le journal dans un parc."
          className="absolute inset-0 size-full object-contain"
        />
      </div>
    </PageShell>
  );
}
