import { Logo } from '@aphralab/design';

import { SITE_RECIPES } from '../content/recipes';
import { LAYOUT, SOCIAL } from './content';
import { Ink, Photo, Scene, Words } from './Scene';
import { seg } from './seg';

/** The frames drawn over the sample posters (page 21), in a box of 100. */
const POSTERS = [
  {
    photo: 'affiche-jardin',
    title: ['Dégustation', 'de la gamme'],
    frames: ['M25 37h17v11h-17Z', 'M42 43H84V66', 'M46 66h47v14h-47Z'],
  },
  {
    photo: 'affiche-verger',
    title: ['Déjeuner', 'botanique'],
    frames: [
      'M9 20h30v12h-30Z',
      'M49 14h35v18h-35Z',
      'M34 38h14v16h-14Z',
      'M48 32h18v15h-18Z',
      'M45 54V76H63',
      'M63 63h17v19h-17Z',
    ],
  },
] as const;

export function Posters() {
  return (
    <Scene chapter="6.Mises en page" screens={3.6} className="b-posters">
      {POSTERS.map(({ photo, title, frames }, i) => (
        <div
          key={photo}
          className={`b-seg b-poster b-poster-${i + 1}`}
          style={seg(i * 0.24 - 0.14, 0.18 + i * 0.24)}
        >
          <Photo name={photo} />
          <svg
            aria-hidden="true"
            viewBox="0 0 100 140"
            preserveAspectRatio="none"
          >
            {frames.map((d, k) => (
              <path
                key={d}
                d={d}
                pathLength={1}
                className="b-seg b-line-draw"
                style={seg(
                  0.2 + i * 0.24 + k * 0.05,
                  0.32 + i * 0.24 + k * 0.05,
                )}
              />
            ))}
          </svg>
          <p>
            {title[0]}
            <br />
            {title[1]}
          </p>
          <Logo variant="wordmark" className="b-poster-logo" />
        </div>
      ))}
      <Words from={0.55} to={0.92} className="b-note">
        {LAYOUT}
      </Words>
    </Scene>
  );
}

const FEED = [1, 2, 3, 5, 6, 7, 8, 9, 11, 12];
const MORE = [
  'hedonisme-2',
  'naturel-4',
  'hedonisme-3',
  'artistique-2',
  'botanique-3',
  'artistique-1',
  'naturel-1',
  'botanique-4',
];
const HIGHLIGHTS = [
  'Histoire',
  'Hédonisme',
  'Botanique',
  'Inclusif',
  'Artistique',
];

export function Feed() {
  return (
    <Scene chapter="7.Social media" screens={4} className="b-social">
      <div className="b-stage">
        <div className="b-seg b-phone" style={seg(-0.2, 0.28)}>
          <div className="b-screen">
            <div className="b-feed">
              <div className="b-profile">
                <Ink name="logo-12" ratio={1} />
                <div>
                  <p>Aphra</p>
                  <p>Boisson de dégustation</p>
                  <p>Clarification artisanale</p>
                </div>
              </div>
              <ul className="b-highlights">
                {HIGHLIGHTS.map((name, i) => (
                  <li key={name}>
                    <Ink name={`expression-${i + 1}`} ratio={1} />
                    {name}
                  </li>
                ))}
              </ul>
              <div className="b-grid">
                {[...FEED.map((n) => `fil-${n}`), ...MORE].map((name) => (
                  <Photo key={name} name={name} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Words from={0.35} to={0.8} className="b-lead">
        {SOCIAL}
      </Words>
    </Scene>
  );
}

export function Cards() {
  return (
    <Scene
      chapter="7.Social media"
      screens={2.4}
      tone="dark"
      className="b-cards"
    >
      <div className="b-seg b-emerge" style={seg(-0.3, 0.6)}>
        <Photo
          name="cartes"
          alt="Les cartes de visite d’Aphra dans leur boîte en métal."
        />
      </div>
    </Scene>
  );
}

const PACKS = {
  'gin-concombre': { photo: 'duo-gin', colour: 'green' },
  'rhum-ananas': { photo: 'duo-rhum', colour: 'yellow' },
  'calva-cafe': { photo: 'duo-calva', colour: 'brown' },
  'vodka-tomate': { photo: 'duo-vodka', colour: 'red' },
} as const;

export function Packaging() {
  const step = 1 / SITE_RECIPES.length;
  return (
    <Scene chapter="8.Packaging" screens={7} className="b-packaging">
      {SITE_RECIPES.map(({ slug, name, ingredients, clarification }, i) => {
        const { photo, colour } = PACKS[slug];
        return (
          <article
            key={slug}
            className="b-seg b-pack"
            style={seg(i ? i * step - 0.06 : -1, i ? i * step + 0.05 : 0, {
              '--colour': `var(--color-${colour})`,
              '--way': i % 2 ? 1 : -1,
            })}
          >
            <div className="b-pack-photo">
              <Photo
                name={photo}
                alt={`La bouteille Aphra ${name}, de face et de dos.`}
              />
            </div>
            <div className="b-pack-side">
              <img
                src={`/images/etiquette-${slug}.webp`}
                alt=""
                fetchPriority="low"
                className="b-seg b-plant"
                style={seg(i * step - 0.05, (i + 1) * step + 0.05)}
              />
              <Logo variant="wordmark" className="b-pack-logo" />
              <p className="b-note">
                <strong>Recette {i + 1}</strong>
                <br />
                {ingredients.map((ingredient) => (
                  <span key={ingredient}>
                    {ingredient}
                    <br />
                  </span>
                ))}
                Clarifié au {clarification}
              </p>
            </div>
          </article>
        );
      })}
    </Scene>
  );
}
