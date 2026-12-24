import type { ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import { CircledLink, Handwriting, MarkerScale } from '@aphralab/design';

import { Face } from '../components/Face';
import { PageShell } from '../components/PageShell';
import { SITE_RECIPES, findRecipe } from '../content/recipes';
import { PLAN_TOP, at, line } from '../utils/plan';

/** The notebook on the plan (pages 9 to 12). Everything is placed from it. */
const BOOK = { x: 429, y: 218.9, w: 1067.6, h: 770.5 };
const RINGS = [
  { hole: 272.2, bar: 279.6 },
  { hole: 591.2, bar: 598.6 },
  { hole: 906.4, bar: 913.8 },
];

/** What moves from one recipe to the next on the plan. */
const LAYOUT = {
  'gin-concombre': {
    x: 1066,
    bottle: [578.8, 288.4, 194.4, 623.2],
    square: [1449.7, 721.7],
    moon: [1450.5, 730.5, 93],
    note: 1191.5,
  },
  'rhum-ananas': {
    x: 1066,
    bottle: [578.3, 284.6, 194.8, 630],
    square: [1464.1, 769.7],
    moon: [1464.75, 735.75, 93],
    note: 1191.5,
  },
  'calva-cafe': {
    x: 1078.5,
    bottle: [582.2, 283.1, 193.6, 630],
    square: [1449.9, 733.4],
    moon: [1449, 739.5, 95.25],
    note: 1204,
  },
  'vodka-tomate': {
    x: 1077,
    bottle: [577, 288.4, 194.4, 630],
    square: [1449.9, 761.3],
    moon: [1450.5, 769.5, 93],
    note: 1208.5,
  },
} as const;

/** The gin's table is shorter: five ingredients, tighter rows. */
const SHORT = {
  rows: [396.5, 434.3, 481.9, 520.1, 628.4, 669.1, 709.7],
  bases: [420.8, 465.7, 508.1, 543.1, 658, 694.3],
  shift: 0,
};
const TALL = {
  rows: [396.5, 434.3, 481.9, 520.1, 647.4, 689.1, 730.9],
  bases: [422.8, 465.7, 508.1, 546.1, 672.3, 714.3],
  shift: 18.9,
};

const px = (x: number) => x - BOOK.x;
const py = (y: number) => y - BOOK.y;

function Binding() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`${BOOK.x} ${BOOK.y} ${BOOK.w} ${BOOK.h}`}
      className="absolute inset-0 hidden size-full overflow-visible fill-none stroke-ink xl:block"
      strokeWidth={0.75}
    >
      <rect x={BOOK.x} y={BOOK.y} width={BOOK.w} height={BOOK.h} />
      <rect x={947.1} y={BOOK.y} width={15.7} height={BOOK.h} />
      {RINGS.map(({ hole, bar }) => (
        <g key={hole}>
          {[911.5, 999.1].map((cx) => (
            <circle
              key={cx}
              cx={cx}
              cy={hole + 12.3}
              r={12.3}
              className="fill-black stroke-none"
            />
          ))}
          <rect
            x={910.5}
            y={bar}
            width={88.3}
            height={10.6}
            className="fill-paper"
          />
        </g>
      ))}
    </svg>
  );
}

export default function Recipe() {
  const recipe = findRecipe(useParams().slug);
  if (!recipe) return <Navigate to="/recettes" replace />;

  const spot = LAYOUT[recipe.slug];
  const table = recipe.slug === 'gin-concombre' ? SHORT : TALL;
  const index = SITE_RECIPES.indexOf(recipe);
  const total = SITE_RECIPES.length * 2;
  const previous =
    SITE_RECIPES[(index - 1 + SITE_RECIPES.length) % SITE_RECIPES.length];
  const next = SITE_RECIPES[(index + 1) % SITE_RECIPES.length];
  const [bottleX, bottleY, bottleW, bottleH] = spot.bottle;
  const markersTop = 733.3 + table.shift;

  /** One row of the table: its box, then its text on the plan's baseline. */
  const row = (
    i: number,
    heading: boolean,
    children: ReactNode,
    size: number,
    lineHeight?: number,
  ) => {
    const Tag = heading ? 'dt' : 'dd';
    const top = table.rows[i];
    return (
      <Tag
        className={`plan-at px-4 py-2 xl:p-0 ${i > 0 ? 'border-t border-ink' : ''}`}
        style={at(0, top - table.rows[0], 290.7, table.rows[i + 1] - top)}
      >
        <div
          className={`plan-at plan-text ${heading ? 'text-nav font-light uppercase' : 'text-caption'}`}
          style={line(
            26.8,
            table.bases[i] - top - (i > 0 ? 1 : 0),
            size,
            lineHeight,
          )}
        >
          {children}
        </div>
      </Tag>
    );
  };

  return (
    <PageShell
      title="Recettes"
      height={860}
      fit={1200}
      after={
        <nav
          aria-label="Autres recettes"
          className="mt-2 flex flex-wrap justify-center gap-x-12 gap-y-4 px-4 font-mono text-nav"
        >
          <CircledLink asChild shape={1} className="px-2">
            <Link to={`/recettes/${previous.slug}`}>
              ← {previous.name.toUpperCase()}
            </Link>
          </CircledLink>
          <CircledLink asChild shape={3} className="px-2">
            <Link to={`/recettes/${next.slug}`}>
              {next.name.toUpperCase()} →
            </Link>
          </CircledLink>
        </nav>
      }
    >
      <article
        className="plan-at relative mx-auto grid max-w-md gap-4 border border-ink px-5 pt-8 pb-5 font-mono md:max-w-3xl md:grid-cols-2 md:gap-8 xl:block xl:max-w-none xl:border-0 xl:p-0"
        style={at(BOOK.x, BOOK.y - PLAN_TOP, BOOK.w, BOOK.h)}
      >
        <Binding />
        <div className="flex flex-col xl:contents">
          <img
            src={recipe.bottle}
            width={486}
            height={1575}
            alt={`Bouteille Aphra ${recipe.name}`}
            style={at(px(bottleX), py(bottleY), bottleW, bottleH)}
            className="plan-at mx-auto h-[26rem] w-auto max-w-none md:h-[34rem]"
          />
          <span
            className="plan-at plan-text mt-auto pt-4 text-caption xl:pt-0"
            style={line(px(456.3), py(964.2), 14)}
          >
            {index * 2 + 1}/{total}
          </span>
        </div>

        <div className="flex flex-col gap-4 border-t border-ink pt-6 md:border-t-0 md:pt-0 xl:contents">
          <h2
            className="plan-at flex items-center justify-between gap-4 px-4 py-2 outline-1 outline-solid -outline-offset-1 outline-ink xl:block xl:p-0"
            style={at(px(spot.x), py(341.1), 290.4, 42.4)}
          >
            <span
              className="plan-at plan-text text-nav font-light whitespace-nowrap uppercase"
              style={line(28, 369 - 341.1, 18.2)}
            >
              {recipe.name}
            </span>{' '}
            <span className="plan-at" style={at(1263.7 - 1066, 350.3 - 341.1)}>
              <Handwriting word={recipe.volume} />
            </span>
          </h2>

          <dl
            className="plan-at outline-1 outline-solid -outline-offset-1 outline-ink"
            style={at(
              px(spot.x),
              py(table.rows[0]),
              290.7,
              table.rows[6] - table.rows[0],
            )}
          >
            {row(0, true, 'Description', 18.2)}
            {row(1, false, recipe.tagline, 16)}
            {row(2, true, 'Ingrédients', 18.2)}
            {row(
              3,
              false,
              <ul>
                {recipe.ingredients.map((ingredient) => (
                  <li key={ingredient} className="whitespace-nowrap">
                    {ingredient}
                  </li>
                ))}
              </ul>,
              13.8,
              16.55,
            )}
            {row(4, true, 'Clarification', 18.2)}
            {row(5, false, recipe.clarification, 14)}
          </dl>

          <section
            aria-label="Marqueurs"
            className="plan-at outline-1 outline-solid -outline-offset-1 outline-ink"
            style={at(px(spot.x), py(markersTop), 228.8, 153.9)}
          >
            <h3
              className="plan-at flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-ink px-4 py-2 xl:block xl:p-0"
              style={at(0, 0, 228.8, 31.1)}
            >
              <span
                className="plan-at plan-text text-caption font-light uppercase"
                style={line(20.7, 754.5 - 733.3, 14.3)}
              >
                Marqueurs
              </span>{' '}
              <span className="plan-at" style={at(spot.note - spot.x, 9.9)}>
                <Handwriting word={recipe.markersTitle} />
              </span>
            </h3>
            <div
              className="plan-at px-4 py-3 xl:p-0"
              style={at(21.8, 37.5, 200)}
            >
              <MarkerScale markers={recipe.markers} />
            </div>
          </section>

          <div className="flex items-end justify-between xl:contents">
            <span
              aria-hidden="true"
              className="plan-at hidden outline-1 outline-solid -outline-offset-1 outline-ink xl:block"
              style={at(px(spot.square[0]), py(spot.square[1]), 93.7, 92.5)}
            />
            <Face
              face={recipe.face}
              alive="sometimes"
              className="plan-at h-auto w-20 max-w-none"
              style={at(px(spot.moon[0]), py(spot.moon[1]), spot.moon[2])}
            />
            <span
              className="plan-at plan-text text-caption"
              style={line(px(1447.4), py(964.2), 14)}
            >
              {index * 2 + 2}/{total}
            </span>
          </div>
        </div>
      </article>
    </PageShell>
  );
}
