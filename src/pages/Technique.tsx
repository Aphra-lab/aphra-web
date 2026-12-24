import { Link } from 'react-router';

import { RingedWord, onPointerReach } from '@aphralab/design';

import { Face } from '../components/Face';
import { PageShell } from '../components/PageShell';
import { TECHNIQUE_TOPICS } from '../content/technique';
import { PLAN_TOP, at, vars } from '../utils/plan';

const CARD = { width: 510.1, height: 761, top: 216.2 };
const FRAME = { width: 412.1, height: 571.3, top: 369.2 };

/** The three cards of the plan (page 4). */
const LAYOUT = {
  histoire: {
    x: 170.7,
    frame: 219.1,
    title: 269.8,
    image: [284.25, 546, 294, 274.5],
  },
  specificites: {
    x: 703.7,
    frame: 751.7,
    title: 737.3,
    image: [846.75, 449.25, 225.75, 432],
  },
  procede: {
    x: 1236.7,
    frame: 1285,
    title: 1363.7,
    image: [1326, 464.25, 321.75, 399],
  },
} as const;

export default function Technique() {
  return (
    <PageShell title="La technique" height={850}>
      <ul className="mx-auto grid max-w-md gap-6 md:max-w-4xl md:grid-cols-2 xl:block xl:max-w-none">
        {TECHNIQUE_TOPICS.map((topic) => {
          const spot = LAYOUT[topic.slug];
          const [x, y, w, h] = spot.image;
          return (
            <li
              key={topic.slug}
              className="plan-at @container"
              style={at(spot.x, CARD.top - PLAN_TOP, CARD.width, CARD.height)}
            >
              <Link
                to={`/technique/${topic.slug}`}
                onPointerEnter={onPointerReach('hover')}
                className="group plan-card aspect-[5101/7610] text-black outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ink"
                style={vars({ '--card': CARD.width })}
              >
                <svg
                  aria-hidden="true"
                  viewBox={`0 0 ${CARD.width} ${CARD.height}`}
                  strokeWidth={0.75}
                  className="absolute inset-0 size-full overflow-visible fill-none stroke-ink"
                >
                  <rect
                    width={CARD.width}
                    height={CARD.height}
                    vectorEffect="non-scaling-stroke"
                  />
                  <rect
                    x={spot.frame - spot.x}
                    y={FRAME.top - CARD.top}
                    width={FRAME.width}
                    height={FRAME.height}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <span
                  className="plan-at"
                  style={at(spot.title - spot.x, 264.8 - CARD.top)}
                >
                  <RingedWord as="h2" className="text-[calc(28.2*var(--u))]">
                    {topic.title}
                  </RingedWord>
                </span>
                <img
                  src={topic.image}
                  width={topic.width}
                  height={topic.height}
                  alt={topic.alt}
                  style={at(x - spot.x, y - CARD.top, w, h)}
                  className="plan-at max-w-none transition-transform duration-300 group-hover:scale-105"
                />
              </Link>
            </li>
          );
        })}
      </ul>
      <Face
        face="sourire"
        className="plan-at hidden max-w-none xl:block"
        style={at(1515.75, 90 - PLAN_TOP, 93, 95.25)}
      />
    </PageShell>
  );
}
