import { useEffect, useState } from 'react';

import { HealthWarning, RingedWord } from '@aphralab/design';

import {
  Colours,
  LogotypeStory,
  Magnifier,
  Moonrise,
  Opacities,
  Protection,
  Variants,
} from '../brand/identity';
import { Columns, Fluted, Opening } from '../brand/imagery';
import { Cards, Feed, Packaging, Posters } from '../brand/products';
import {
  Celery,
  Elements,
  Expressions,
  Script,
  Typeface,
} from '../brand/writing';
import { Zoom } from '../brand/Zoom';
import { watchScene, type Tone } from '../brand/engine';
import { SiteHeader } from '../components/SiteHeader';
import { cn } from '../utils/cn';
import '../brand/brand.css';

/** What stands around the wordmark, on the first and on the last screen. */
function Cover({ heading = false }: { heading?: boolean }) {
  const Title = heading ? 'h1' : 'p';
  return (
    <>
      <Title className="b-cover-title" aria-hidden={!heading || undefined}>
        The Brand
      </Title>
      <div className="b-cover-foot">
        <RingedWord as="p">Défilez</RingedWord>
        <HealthWarning className="text-center" />
      </div>
    </>
  );
}

/** The header leaves on the way down and comes back on the way up. */
function useHeader() {
  const [state, setState] = useState<'top' | 'shown' | 'gone'>('top');
  useEffect(() => {
    let before = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      if (y < 40 || y > end - 4) setState('top');
      else if (y > before + 2) setState('gone');
      else if (y < before - 6) setState('shown');
      before = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return state;
}

/** The tab at the edge of every page of the brandbook, with its chapter. */
function SideTab() {
  const [scene, setScene] = useState<{ chapter: string; tone: Tone }>({
    chapter: '',
    tone: 'paper',
  });
  useEffect(
    () =>
      watchScene(({ chapter, tone }) => {
        setScene({ chapter, tone });
      }),
    [],
  );
  return (
    <p
      aria-hidden="true"
      className={cn('b-tab', scene.tone === 'dark' && 'b-tab-dark')}
      data-shown={scene.chapter !== ''}
    >
      <strong>{scene.chapter}</strong> - Aphra - The Brand
    </p>
  );
}

/**
 * The brandbook as one long page. It ends on the picture it starts with, and
 * goes on from the top (src/brand/engine.ts).
 */
export default function TheBrand() {
  const header = useHeader();
  return (
    <div className="b-book bg-paper font-mono text-black">
      <div className="b-header" data-state={header}>
        <SiteHeader
          title="The Brand"
          className="mx-auto w-full max-w-letter px-4 md:px-[4.6875rem]"
        />
      </div>
      <SideTab />
      <main>
        <Zoom chapter="">
          <Cover heading />
        </Zoom>
        <LogotypeStory />
        <Magnifier />
        <Moonrise />
        <Protection />
        <Variants />
        <Opacities />
        <Colours />
        <Typeface />
        <Typeface lower />
        <Script />
        <Expressions />
        <Elements />
        <Celery />
        <Opening theme="botanique" main={3} />
        <Columns theme="hedonisme" />
        <Opening theme="naturel" main={4} round />
        <Fluted theme="artistique" order={[2, 3, 1, 4]} />
        <Posters />
        <Feed />
        <Cards />
        <Packaging />
        <Zoom chapter="" backwards>
          <Cover />
        </Zoom>
      </main>
    </div>
  );
}
