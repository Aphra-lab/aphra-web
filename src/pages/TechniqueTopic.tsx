import { Link, Navigate, useParams } from 'react-router';

import { CircledLink, RingedWord } from '@aphralab/design';

import { PageShell } from '../components/PageShell';
import { findTopic } from '../content/technique';
import { PLAN_TOP, at } from '../utils/plan';

/** The title and the engraving of each topic (pages 5 to 7 of the plan). */
const LAYOUT = {
  histoire: { title: 795.6, image: [733.5, 483, 429, 400.5] },
  specificites: { title: 737.3, image: [833.25, 406.5, 272.25, 521.25] },
  procede: { title: 826.6, image: [774, 425.25, 384.75, 477] },
} as const;

export default function TechniqueTopic() {
  const topic = findTopic(useParams().slug);
  if (!topic) return <Navigate to="/technique" replace />;

  const spot = LAYOUT[topic.slug];
  const [x, y, w, h] = spot.image;

  return (
    <PageShell
      title="La technique"
      height={800}
      fit={1280}
      after={
        <p className="mt-2 text-center">
          <CircledLink asChild shape={2} className="px-2 font-mono text-nav">
            <Link to="/technique">← LA TECHNIQUE</Link>
          </CircledLink>
        </p>
      }
    >
      <article className="flex flex-col items-center gap-12 xl:contents">
        <div className="plan-at" style={at(spot.title, 264.8 - PLAN_TOP)}>
          <RingedWord as="h2" className="md:text-[1.7625rem]">
            {topic.title}
          </RingedWord>
        </div>
        <img
          src={topic.image}
          width={topic.width}
          height={topic.height}
          alt={topic.alt}
          style={at(x, y - PLAN_TOP, w, h)}
          className="plan-at h-auto max-h-[55vh] w-auto max-w-full xl:max-h-none xl:max-w-none"
        />
      </article>
    </PageShell>
  );
}
