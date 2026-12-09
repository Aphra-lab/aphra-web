import { CircledLink, HealthWarning } from '@aphralab/design';

import { CircledWord } from '../components/CircledWord';
import { SiteHeader } from '../components/SiteHeader';

const PHONE = '06 24 51 14 04';
const EMAIL = 'contact@aphralab.com';

export default function Contact() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader title="Contact" />
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-10 md:grid-cols-2 md:px-12">
        <div className="flex flex-col gap-8 font-mono text-body">
          <CircledWord as="h2" className="justify-start text-nav">
            Contact
          </CircledWord>
          <p>
            Si vous voulez en savoir un peu plus ou alors déguster nos
            créations, vous pouvez contacter Eliott Chirin, fondateur mais avant
            tout consommateur d’Aphra.
          </p>
          <p className="leading-loose">
            Son numéro de téléphone :{' '}
            <CircledLink
              href={`tel:+33${PHONE.replace(/\s/g, '').slice(1)}`}
              shape={1}
              className="px-1 font-medium"
            >
              {PHONE.replace(/\s/g, '')}
            </CircledLink>
            <br />
            Son mail est :{' '}
            <CircledLink
              href={`mailto:${EMAIL}`}
              shape={2}
              className="px-1 font-medium"
            >
              {EMAIL}
            </CircledLink>
          </p>
        </div>
        <img
          src="/images/contact-citron.webp"
          width={669}
          height={977}
          alt="Un homme en costume beige, la tête cachée par un citron à lunettes de soleil, lit le journal dans un parc."
          className="mx-auto h-auto max-h-[75vh] w-auto max-w-full"
        />
      </main>
      <footer className="px-4 pb-6 md:px-12">
        <HealthWarning />
      </footer>
    </div>
  );
}
