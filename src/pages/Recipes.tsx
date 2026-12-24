import { Link } from 'react-router';

import { CircledLink, Handwriting, onPointerReach } from '@aphralab/design';

import { Face } from '../components/Face';
import { PageShell } from '../components/PageShell';
import { SITE_RECIPES } from '../content/recipes';
import { PLAN_TOP, at, line, vars } from '../utils/plan';

const CARD = { width: 408.4, height: 755.6, top: 208.9 };

/**
 * Where each card stands on the plan (page 8), and the box of its bottle, its
 * face, its volume and its degree. `pitch` is the note of its glass. Clément did not lay the four out alike.
 */
const LAYOUT = {
  'gin-concombre': {
    pitch: 1.26,
    x: 105.7,
    volume: 141.1,
    degree: 396.6,
    centre: 306,
    tagline: 306.5,
    bottle: [231.75, 265.5, 156, 500.25],
    face: [427.5, 333.4, 93.75, 95.9],
  },
  'rhum-ananas': {
    pitch: 1,
    x: 539.2,
    volume: 569.4,
    degree: 825.9,
    centre: 740,
    tagline: 734.7,
    bottle: [659.25, 262.5, 155.25, 501],
    face: [863.25, 333.75, 93, 95.25],
  },
  'calva-cafe': {
    pitch: 0.84,
    x: 972.2,
    volume: 999.6,
    degree: 1266,
    centre: 1176,
    tagline: 1167.7,
    bottle: [1095, 260.25, 154.5, 502.5],
    face: [1293.6, 337.2, 95.5, 97.4],
  },
  'vodka-tomate': {
    pitch: 1.12,
    x: 1405.7,
    volume: 1429.5,
    degree: 1708.2,
    centre: 1609.5,
    tagline: 1609,
    bottle: [1530.75, 264, 155.25, 503.25],
    face: [1726.5, 338.25, 93, 101.25],
  },
} as const;

/** The ticket outline: a card with half an ellipse cut into each side. */
function Ticket() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${CARD.width} ${CARD.height}`}
      className="absolute inset-0 size-full overflow-visible fill-none stroke-ink"
    >
      <path
        vectorEffect="non-scaling-stroke"
        strokeWidth={0.75}
        d={`M0 0H${CARD.width}V591.4a33 26.5 0 0 0 0 53V${CARD.height}H0V644.4a33 26.5 0 0 0 0-53Z`}
      />
    </svg>
  );
}

export default function Recipes() {
  return (
    <PageShell
      title="Recettes"
      height={820}
      after={
        <p className="mt-4 text-center">
          <CircledLink asChild shape={2} className="px-2 font-mono text-nav">
            <Link to="/articles">ARTICLES</Link>
          </CircledLink>
        </p>
      }
    >
      <ul className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2 xl:block xl:max-w-none">
        {SITE_RECIPES.map((recipe) => {
          const spot = LAYOUT[recipe.slug];
          const box = ([x, y, w, h]: readonly [
            number,
            number,
            number,
            number,
          ]) => at(x - spot.x, y - CARD.top, w, h);
          const centred = (centre: number, base: number, size: number) =>
            line(centre - spot.x - 200, base - CARD.top, size, undefined, 400);
          return (
            <li
              key={recipe.slug}
              className="plan-at @container"
              style={at(spot.x, CARD.top - PLAN_TOP, CARD.width, CARD.height)}
            >
              <Link
                to={`/recettes/${recipe.slug}`}
                onPointerEnter={onPointerReach('glass', undefined, spot.pitch)}
                className="group plan-card aspect-[4084/7556] font-mono text-black outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ink"
                style={vars({ '--card': CARD.width })}
              >
                <Ticket />
                <span
                  className="plan-at plan-text"
                  style={line(spot.volume - spot.x, 246.9 - CARD.top, 16)}
                >
                  {recipe.volume}
                </span>
                <span
                  className="plan-at"
                  style={at(spot.degree - spot.x, 227.8 - CARD.top)}
                >
                  <Handwriting word={recipe.degree} />
                </span>
                <img
                  src={recipe.bottle}
                  width={486}
                  height={1575}
                  alt={`Bouteille Aphra ${recipe.name}`}
                  style={box(spot.bottle)}
                  className="plan-at max-w-none transition duration-500 group-hover:-translate-y-1 group-hover:grayscale-0 group-focus-visible:grayscale-0 [@media(hover:hover)]:grayscale"
                />
                <span
                  className="plan-at plan-text text-center uppercase"
                  style={centred(spot.centre, 835.8, 20.7)}
                >
                  {recipe.name}
                </span>
                <span
                  className="plan-at plan-text text-center"
                  style={centred(spot.tagline, 877.3, 16)}
                >
                  {recipe.tagline}
                </span>
                <Face
                  face={recipe.face}
                  alive="hover"
                  className="plan-at max-w-none"
                  style={box(spot.face)}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </PageShell>
  );
}
