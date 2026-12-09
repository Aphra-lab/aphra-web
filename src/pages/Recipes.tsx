import { Link } from 'react-router';

import { CircledLink } from '@aphralab/design';

import { PageShell } from '../components/PageShell';
import { SITE_RECIPES } from '../content/recipes';

/** The ticket notch: half a ring cut into each side of the card. */
function Notch({ side }: { side: 'left' | 'right' }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute top-[82%] size-10 ${side === 'left' ? '-left-5' : '-right-5'}`}
    >
      <svg viewBox="0 0 40 40" className="size-full">
        <circle
          cx={20}
          cy={20}
          r={19.5}
          className="fill-paper stroke-ink"
          strokeWidth={1}
        />
      </svg>
    </span>
  );
}

export default function Recipes() {
  return (
    <PageShell title="Recettes">
      <ul className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
        {SITE_RECIPES.map((recipe) => (
          <li key={recipe.slug} className="relative">
            <Link
              to={`/recettes/${recipe.slug}`}
              className="group relative flex h-full flex-col overflow-hidden border border-ink px-5 pt-4 pb-10 outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span className="flex items-baseline justify-between font-mono text-caption">
                <span>{recipe.volume}</span>
                <span className="font-script text-nav">{recipe.degree}</span>
              </span>
              <img
                src={recipe.bottle}
                width={580}
                height={1870}
                alt={`Bouteille Aphra ${recipe.name}`}
                className="mx-auto mt-4 h-[42vh] min-h-64 w-auto transition-transform duration-300 group-hover:-translate-y-1"
              />
              <span className="mt-8 text-center font-mono text-nav uppercase">
                {recipe.name}
              </span>
              <span className="mt-3 text-center font-mono text-caption">
                {recipe.tagline}
              </span>
              <Notch side="left" />
              <Notch side="right" />
            </Link>
            <img
              src={recipe.face}
              width={391}
              height={400}
              alt=""
              className="pointer-events-none absolute top-[14%] -right-3 w-14"
            />
          </li>
        ))}
      </ul>
      <p className="mt-12 text-center">
        <CircledLink asChild shape={2} className="px-2 font-mono text-nav">
          <Link to="/articles">ARTICLES</Link>
        </CircledLink>
      </p>
    </PageShell>
  );
}
