import { PageShell } from '../components/PageShell';
import { PLAN_TOP, at } from '../utils/plan';

/** The empty cards of the plan (page 13): two rows of four. */
const COLUMNS = [130.7, 545.5, 959.2, 1373];
const ROWS = [
  { y: 210, inset: 25.4 },
  { y: 665.2, inset: 29.2 },
];

export default function Articles() {
  return (
    <PageShell title="Articles" height={960}>
      <p className="sr-only">Les articles arrivent bientôt.</p>
      <ul
        aria-hidden="true"
        className="mx-auto grid grid-cols-2 gap-3 md:gap-6 xl:block"
      >
        {ROWS.flatMap(({ y, inset }) =>
          COLUMNS.map((x) => (
            <li
              key={`${x}-${y}`}
              className="plan-at"
              style={at(x, y - PLAN_TOP, 391.5, 429.1)}
            >
              <svg
                viewBox="0 0 391.5 429.1"
                strokeWidth={0.75}
                className="block h-auto w-full overflow-visible fill-none stroke-ink"
              >
                <rect
                  width={391.5}
                  height={429.1}
                  vectorEffect="non-scaling-stroke"
                />
                <rect
                  x={25}
                  y={inset}
                  width={340.8}
                  height={303.4}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </li>
          )),
        )}
      </ul>
    </PageShell>
  );
}
