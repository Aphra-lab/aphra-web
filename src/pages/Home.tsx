import { Link } from 'react-router';

import { CircledLink, LetterPage } from '@aphralab/design';

import { Face } from '../components/Face';
import { SiteHeader } from '../components/SiteHeader';

const PHOTOS = {
  garden: {
    src: '/images/accueil-jardin.webp',
    width: 654,
    height: 1023,
    alt: 'Un homme penché dans un massif de grandes feuilles.',
  },
  book: {
    src: '/images/accueil-livre.webp',
    width: 216,
    height: 295,
    alt: 'Un vieux livre usé, posé sur du bois.',
  },
  plants: {
    src: '/images/accueil-plantes.webp',
    width: 1098,
    height: 792,
    alt: 'Des tiges de plantes vertes en gros plan.',
  },
} as const;

function Photo({
  name,
  className,
}: {
  name: keyof typeof PHOTOS;
  className?: string;
}) {
  return <img {...PHOTOS[name]} className={className} />;
}

// The space on each side of the letter. The photos of the plan are placed in
// it with `--side`, one pixel of that space on a 1920-wide screen.
const SIDE =
  'pointer-events-none absolute inset-y-0 hidden w-[calc((100%-var(--container-letter))/2)] [--side:min(1px,calc((100vw-41.8125rem)/1251_+_0.001px))] xl:block';

/** The line breaks of the plan's letter; phones wrap on their own. */
function Break() {
  return (
    <>
      {' '}
      <br className="hidden md:inline" />
    </>
  );
}

export default function Home() {
  return (
    <div className="relative overflow-x-clip bg-paper">
      <LetterPage
        header={<SiteHeader />}
        signOff={
          <div className="relative">
            <p>Sobrement,</p>
            <Face
              face="sourire"
              className="mt-1 mr-0 ml-auto block h-auto w-[5.8125rem] md:absolute md:top-[1.45rem] md:left-[29.28rem] md:m-0"
            />
            <p className="pr-0.5 text-right uppercase md:mt-[5.77rem]">
              Aphra Team
            </p>
          </div>
        }
        address={
          <>
            Aphra SAS,
            <br />
            23-31 impasse Prudhon,
            <br />
            94200 Ivry sur Seine
          </>
        }
      >
        <p>
          Bienvenue,
          <br />
          Vous êtes sur le site internet d’Aphra.
          <br />
          Marque de boisson de dégustation
          <Break />
          fabriquée à l’aide d’une{' '}
          <CircledLink asChild shape={1}>
            <Link to="/technique">technique</Link>
          </CircledLink>
          <Break />
          de clarification artisanale.
        </p>
        <p>
          Ici, vous pouvez découvrir nos
          <Break />
          différentes{' '}
          <CircledLink asChild shape={2}>
            <Link to="/recettes">recettes</Link>
          </CircledLink>{' '}
          signatures.
        </p>
        <p>
          Nous travaillons main dans la main
          <Break />
          avec différents partenaires à Paris
          <Break />
          et worldwide.
        </p>
        <p>
          Pour plus amples informations,
          <Break />
          n’hésitez pas à nous{' '}
          <CircledLink asChild shape={3}>
            <Link to="/contact">contacter</Link>
          </CircledLink>
          <Break />
          pour que l’on se contacte.
        </p>
        <div className="grid grid-cols-3 items-start gap-3 pt-8 xl:hidden">
          <Photo name="garden" className="h-auto w-full" />
          <Photo name="book" className="h-auto w-full" />
          <Photo name="plants" className="h-auto w-full" />
        </div>
      </LetterPage>

      <div className={`${SIDE} left-0`}>
        <Photo
          name="garden"
          className="absolute top-[315px] right-[calc(77*var(--side))] h-[calc(530*var(--side))] w-[calc(339*var(--side))] object-cover"
        />
      </div>
      <div className={`${SIDE} right-0`}>
        <Photo
          name="book"
          className="absolute top-[177px] left-[calc(-62.4*var(--side))] h-[calc(361.5*var(--side))] w-[calc(264*var(--side))] object-cover"
        />
        <Photo
          name="plants"
          className="absolute top-[calc(177px+456.8*var(--side))] left-[calc(126.9*var(--side))] h-[calc(264*var(--side))] w-[calc(366*var(--side))] object-cover"
        />
      </div>
    </div>
  );
}
