import { Link } from 'react-router';

import { CircledLink, LetterPage, onPointerReach } from '@aphralab/design';

import { Face } from '../components/Face';
import { SiteHeader } from '../components/SiteHeader';
import { cn } from '../utils/cn';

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

// The photos drift by a few pixels, each at its own pace. They start from
// their place on the plan. On phones they are small and move less.
const FLOAT = {
  garden:
    'motion-safe:animate-float [--float-x:2px] [--float-y:-4px] xl:[--float-x:5px] xl:[--float-y:-14px]',
  book: 'motion-safe:animate-float [--float-for:5.5s] [--float-x:-2px] [--float-y:4px] xl:[--float-x:-4px] xl:[--float-y:12px]',
  plants:
    'motion-safe:animate-float [--float-for:8.5s] [--float-x:-2px] [--float-y:-4px] xl:[--float-x:-10px] xl:[--float-y:-10px]',
};

function Photo({
  name,
  className,
}: {
  name: keyof typeof PHOTOS;
  className?: string;
}) {
  return (
    <img
      {...PHOTOS[name]}
      onPointerEnter={onPointerReach(name === 'book' ? 'paper' : 'leaves')}
      className={cn('pointer-events-auto', FLOAT[name], className)}
    />
  );
}

// The space on each side of the letter. The photos of the plan are placed in
// it with `--side`, one pixel of that space on a 1920-wide screen, and `--down`,
// one pixel of the height of a 1080-high one.
const SIDE =
  'pointer-events-none absolute inset-y-0 hidden w-[calc((100%-var(--container-letter))/2)] [--down:min(1px,calc(100.1dvh/1080))] [--side:min(var(--down),calc((100.1vw-41.8125rem)/1251))] xl:block';

// The page never scrolls. When the window gets lower the gaps close first, then
// the text shrinks. The plan's sizes come back from 935 px of height up.
const FIT = [
  '[--letter-gap:clamp(0.15px,calc((100dvh-665px)/205),1px)]',
  '[--letter-size:clamp(0.75rem,calc((100dvh-294px)/25),min(4vw,1rem))]',
  'md:[--letter-gap:clamp(0.35px,calc((100dvh-755px)/294),1px)]',
  'md:[--letter-size:clamp(0.6875rem,calc((100dvh-422px)/24.6),1.0625rem)]',
  'xl:[--letter-gap:clamp(0.35px,calc((100dvh-633px)/300),1px)]',
  'xl:[--letter-size:clamp(0.6875rem,calc((100dvh-325px)/24.6),1.0625rem)]',
].join(' ');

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
        oneScreen
        className={FIT}
        header={<SiteHeader />}
        pictures={
          <div className="absolute inset-0 flex items-end justify-between [container-type:size]">
            {(['garden', 'book', 'plants'] as const).map((name) => (
              <Photo
                key={name}
                name={name}
                className="h-[min(100cqh,calc((100cqw-1.5rem)/2.8))] w-auto"
              />
            ))}
          </div>
        }
        signOff={
          <>
            <p>Sobrement,</p>
            {/* On phones the signature stands beside the address. */}
            <p className="relative mt-[calc(2lh+24*var(--letter-gap))] text-right uppercase md:mt-[calc(92.3*var(--letter-gap))] md:pr-0.5">
              <Face
                face="sourire"
                className="absolute right-0 bottom-full h-auto w-14 md:-right-[2.7rem] md:bottom-[calc(100%-0.3rem)] md:w-[5.8125rem]"
              />
              Aphra Team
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
          Marque de boisson de dégustation
          <Break />
          fabriquée à l’aide d’une{' '}
          <CircledLink asChild shape={1} reveal="hover" nudge>
            <Link to="/technique">technique</Link>
          </CircledLink>
          <Break />
          de clarification artisanale.
        </p>
        <p>
          Ici, vous pouvez découvrir nos
          <Break />
          différentes{' '}
          <CircledLink asChild shape={2} reveal="hover" nudge>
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
          <CircledLink asChild shape={3} reveal="hover" nudge>
            <Link to="/contact">contacter</Link>
          </CircledLink>
          <Break />
          pour que l’on se contacte.
        </p>
      </LetterPage>

      <div className={`${SIDE} left-0`}>
        <Photo
          name="garden"
          className="absolute top-[calc(315*var(--down))] right-[calc(77*var(--side))] h-[calc(530*var(--side))] w-[calc(339*var(--side))] object-cover"
        />
      </div>
      <div className={`${SIDE} right-0`}>
        <Photo
          name="book"
          className="absolute top-[calc(177*var(--down))] left-[calc(-62.4*var(--side))] h-[calc(361.5*var(--side))] w-[calc(264*var(--side))] object-cover"
        />
        <Photo
          name="plants"
          className="absolute top-[calc(177*var(--down)+456.8*var(--side))] left-[calc(126.9*var(--side))] h-[calc(264*var(--side))] w-[calc(366*var(--side))] object-cover"
        />
      </div>
    </div>
  );
}
