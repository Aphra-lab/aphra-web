import { HealthWarning } from '@aphralab/design';

import { SiteHeader } from '../components/SiteHeader';

const PHOTO = 'block h-auto w-full object-cover';

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-paper text-ink lg:grid lg:grid-cols-[1fr_minmax(0,40rem)_1fr]">
      <div className="hidden lg:flex lg:items-start lg:justify-end lg:pt-[29vh] lg:pr-[2.5vw]">
        <img
          src="/images/accueil-jardin.webp"
          width={654}
          height={1023}
          alt="Un homme penché dans un massif de grandes feuilles."
          className={`${PHOTO} max-w-[18vw]`}
        />
      </div>

      <div className="mx-4 flex min-h-screen flex-col border-x border-ink lg:mx-0">
        <SiteHeader />
        <main className="mx-auto w-full max-w-measure flex-1 space-y-6 px-4 py-16 font-mono text-body md:py-24">
          <p>
            Bienvenue,
            <br />
            Vous êtes sur le site internet d’Aphra.
            <br />
            Marque de boisson de dégustation fabriquée à l’aide d’une technique
            de clarification artisanale.
          </p>
          <p>Ici, vous pouvez découvrir nos différentes recettes signatures.</p>
          <p>
            Nous travaillons main dans la main avec différents partenaires à
            Paris et worldwide.
          </p>
          <p>
            Pour plus amples informations, n’hésitez pas à nous contacter pour
            que l’on se contacte.
          </p>
          <p className="pt-4">Sobrement,</p>
          <div className="flex items-end justify-end gap-2 pt-2">
            <p className="text-caption uppercase">Aphra Team</p>
            <img
              src="/images/visage-1.webp"
              width={391}
              height={400}
              alt=""
              className="-mb-2 w-14"
            />
          </div>
        </main>
        <address className="mx-auto w-full max-w-measure px-4 pb-12 font-mono text-caption not-italic">
          Aphra SAS,
          <br />
          23-31 impasse Prudhon,
          <br />
          94200 Ivry sur Seine
        </address>

        <div className="grid grid-cols-3 items-start gap-3 px-4 pb-10 lg:hidden">
          <img
            src="/images/accueil-jardin.webp"
            width={654}
            height={1023}
            alt="Un homme penché dans un massif de grandes feuilles."
            className={PHOTO}
          />
          <img
            src="/images/accueil-livre.webp"
            width={216}
            height={295}
            alt="Un vieux livre usé, posé sur du bois."
            className={PHOTO}
          />
          <img
            src="/images/accueil-plantes.webp"
            width={798}
            height={1105}
            alt="Des tiges de plantes vertes en gros plan."
            className={PHOTO}
          />
        </div>

        <footer className="mx-auto w-full max-w-measure px-4 pb-8">
          <HealthWarning />
        </footer>
      </div>

      <div className="relative hidden lg:block">
        <img
          src="/images/accueil-livre.webp"
          width={216}
          height={295}
          alt="Un vieux livre usé, posé sur du bois."
          className={`${PHOTO} absolute top-[16vh] left-[-2.5vw] max-w-[14vw]`}
        />
        <img
          src="/images/accueil-plantes.webp"
          width={798}
          height={1105}
          alt="Des tiges de plantes vertes en gros plan."
          className={`${PHOTO} absolute top-[58vh] left-[7vw] aspect-[203/147] max-w-[19vw]`}
        />
      </div>
    </div>
  );
}
