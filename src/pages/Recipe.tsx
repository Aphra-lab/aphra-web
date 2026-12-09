import type { ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import { CircledLink } from '@aphralab/design';

import { PageShell } from '../components/PageShell';
import { Ring } from '../components/Ring';
import { MARKER_MAX, SITE_RECIPES, findRecipe } from '../content/recipes';

function BinderRing() {
  return (
    <span aria-hidden="true" className="flex w-16 items-center justify-between">
      <span className="size-3 bg-ink [clip-path:circle(50%)]" />
      <span className="h-1.5 flex-1 border-y border-ink" />
      <span className="size-3 bg-ink [clip-path:circle(50%)]" />
    </span>
  );
}

function Row({
  children,
  heading = false,
}: {
  children: ReactNode;
  heading?: boolean;
}) {
  return (
    <div
      className={`border-x border-b border-ink px-3 py-1.5 font-mono ${heading ? 'text-caption uppercase' : 'text-caption'}`}
    >
      {children}
    </div>
  );
}

export default function Recipe() {
  const recipe = findRecipe(useParams().slug);
  if (!recipe) return <Navigate to="/recettes" replace />;

  const index = SITE_RECIPES.indexOf(recipe);
  const total = SITE_RECIPES.length * 2;
  const previous =
    SITE_RECIPES[(index - 1 + SITE_RECIPES.length) % SITE_RECIPES.length];
  const next = SITE_RECIPES[(index + 1) % SITE_RECIPES.length];

  return (
    <PageShell title="Recettes" titleTo="/recettes">
      <article className="relative mx-auto grid max-w-4xl border border-ink md:grid-cols-2">
        <div className="relative flex min-h-[26rem] items-center justify-center p-8 md:border-r md:border-ink">
          <img
            src={recipe.bottle}
            width={580}
            height={1870}
            alt={`Bouteille Aphra ${recipe.name}`}
            className="h-[48vh] min-h-80 w-auto"
          />
          <span className="absolute bottom-3 left-4 font-mono text-caption">
            {index * 2 + 1}/{total}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-1/2 hidden -translate-x-1/2 flex-col justify-around md:flex"
        >
          <BinderRing />
          <BinderRing />
          <BinderRing />
        </div>

        <div className="relative px-6 pt-8 pb-12 md:pl-14">
          <h1 className="flex items-baseline justify-between border border-ink px-3 py-1.5 font-mono text-caption uppercase">
            {recipe.name}
            <span className="font-script text-nav normal-case">
              {recipe.volume}
            </span>
          </h1>

          <div className="mt-2 border-t border-ink">
            <Row heading>Description</Row>
            <Row>{recipe.tagline}</Row>
            <Row heading>Ingrédients</Row>
            <Row>
              <ul>
                {recipe.ingredients.map((ingredient) => (
                  <li key={ingredient}>{ingredient}</li>
                ))}
              </ul>
            </Row>
            <Row heading>Clarification</Row>
            <Row>{recipe.clarification}</Row>
          </div>

          <div className="mt-6 flex items-end gap-4">
            <section
              aria-label="Marqueurs"
              className="flex-1 border border-ink"
            >
              <h2 className="flex items-baseline justify-between gap-2 border-b border-ink px-3 py-1.5 font-mono text-caption uppercase">
                Marqueurs
                <span className="font-script text-caption">
                  {recipe.markersTitle}
                </span>
              </h2>
              <dl className="space-y-1 px-3 py-2 font-mono text-caption">
                {recipe.markers.map((marker) => (
                  <div key={marker.label} className="flex items-center gap-3">
                    <dt className="w-24">{marker.label}</dt>
                    <dd className="flex">
                      <span className="sr-only">
                        {marker.value} sur {MARKER_MAX}
                      </span>
                      {Array.from({ length: MARKER_MAX }, (_, i) => (
                        <Ring
                          key={i}
                          filled={i < marker.value}
                          className="-ml-px size-3.5 first:ml-0"
                        />
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
            <img
              src="/images/visage-5.webp"
              width={391}
              height={400}
              alt=""
              className="hidden w-14 border border-ink p-1 sm:block"
            />
          </div>

          <span className="absolute right-4 bottom-3 font-mono text-caption">
            {index * 2 + 2}/{total}
          </span>
        </div>
      </article>

      <nav
        aria-label="Autres recettes"
        className="mt-10 flex justify-center gap-12 font-mono text-nav"
      >
        <CircledLink asChild shape={1} className="px-2">
          <Link to={`/recettes/${previous.slug}`}>
            ← {previous.name.toUpperCase()}
          </Link>
        </CircledLink>
        <CircledLink asChild shape={3} className="px-2">
          <Link to={`/recettes/${next.slug}`}>{next.name.toUpperCase()} →</Link>
        </CircledLink>
      </nav>
    </PageShell>
  );
}
