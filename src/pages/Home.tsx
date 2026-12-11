import { Link } from 'react-router';

import { CircledLink, LetterPage, Text } from '@aphralab/design';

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
    width: 798,
    height: 1105,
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

// The space on each side of the letter, where the photos of the plan sit.
const SIDE =
  'pointer-events-none absolute inset-y-0 hidden w-[calc((100%-var(--container-letter))/2)] xl:block';

export default function Home() {
  return (
    <div className="relative overflow-x-clip bg-paper">
      <LetterPage
        header={<SiteHeader />}
        signOff={
          <>
            <p>Sobrement,</p>
            <p className="mt-6 flex items-end justify-end gap-2 text-ink">
              <Text as="span" variant="caption" className="uppercase">
                Aphra Team
              </Text>
              <Face face={1} className="-mb-2 size-14" />
            </p>
          </>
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
          Marque de boisson de dégustation fabriquée à l’aide d’une{' '}
          <CircledLink asChild shape={1}>
            <Link to="/technique">technique</Link>
          </CircledLink>{' '}
          de clarification artisanale.
        </p>
        <p>
          Ici, vous pouvez découvrir nos différentes{' '}
          <CircledLink asChild shape={2}>
            <Link to="/recettes">recettes</Link>
          </CircledLink>{' '}
          signatures.
        </p>
        <p>
          Nous travaillons main dans la main avec différents partenaires à Paris
          et worldwide.
        </p>
        <p>
          Pour plus amples informations, n’hésitez pas à nous{' '}
          <CircledLink asChild shape={3}>
            <Link to="/contact">contacter</Link>
          </CircledLink>{' '}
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
          className="absolute top-72 right-[12%] h-auto w-[60%]"
        />
      </div>
      <div className={`${SIDE} right-0`}>
        <Photo
          name="book"
          className="absolute top-44 -left-[10%] h-auto w-[46%]"
        />
        <Photo
          name="plants"
          className="absolute top-[31rem] left-[16%] aspect-[164/118] w-[66%] object-cover"
        />
      </div>
    </div>
  );
}
