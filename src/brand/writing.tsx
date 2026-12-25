import { cn } from '../utils/cn';
import { vars } from '../utils/plan';
import { CELERY, ELEMENTS, FACES_TEXT, TYPE_MAIN, TYPE_TEXT } from './content';
import { HAND } from './handwriting';
import { Ink, Photo, Scene, Words } from './Scene';
import { seg } from './seg';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const FIGURES = '1234567890';
const CUTS = [
  { weight: 300 },
  { weight: 400 },
  { weight: 500 },
  { weight: 300, italic: true },
  { weight: 400, italic: true },
  { weight: 500, italic: true },
];

/** The alphabets of DM Mono, sliding past each other. */
export function Typeface({ lower = false }: { lower?: boolean }) {
  const letters = lower ? LETTERS.toLowerCase() : LETTERS;
  const line = `${letters} ${FIGURES} `;
  return (
    <Scene
      chapter="3.Typographies"
      screens={lower ? 2.8 : 3.4}
      tone={lower ? 'paper' : 'dark'}
      className={cn('b-type', lower && 'b-type-lower')}
    >
      <h3 className="b-seg b-type-title" style={seg(0, 0.22)}>
        <span>{lower ? 'typographie' : 'TYPOGRAPHIE'}</span>
        <span>{lower ? 'courante' : 'PRINCIPALE'}</span>
        <small>{lower ? 'dm mono' : 'DM MONO'}</small>
      </h3>
      <div aria-hidden="true" className="b-rows">
        {CUTS.map(({ weight, italic }, i) => (
          <p
            key={i}
            style={{
              fontWeight: weight,
              fontStyle: italic ? 'italic' : undefined,
              ...vars({ '--way': i % 2 ? 1 : -1 }),
            }}
          >
            {line.repeat(3)}
          </p>
        ))}
      </div>
      <Words from={0.35} to={0.9} className="b-note b-type-note">
        {lower ? TYPE_TEXT : TYPE_MAIN}
      </Words>
    </Scene>
  );
}

/** Magnolia as pictures: its font files may not be served here. */
export function Script() {
  const lines = [
    { name: 'manuscrit-titre', ratio: 964 / 263, large: true },
    { name: 'manuscrit-nom', ratio: 760 / 128 },
    { name: 'manuscrit-fin', ratio: 731 / 339 },
    { name: 'manuscrit-capitales', ratio: 734 / 274 },
    { name: 'manuscrit-gras', ratio: 732 / 340 },
    { name: 'manuscrit-capitales-gras', ratio: 735 / 274 },
  ];
  return (
    <Scene chapter="3.Typographies" screens={3} className="b-script">
      <h3 className="sr-only">Typographie secondaire : Magnolia</h3>
      {lines.map(({ name, ratio, large }, i) => (
        <div
          key={name}
          className={cn('b-seg b-write', large && 'b-write-large')}
          style={seg(i * 0.13 - 0.12, 0.12 + i * 0.13)}
        >
          <Ink name={name} ratio={ratio} />
        </div>
      ))}
    </Scene>
  );
}

export function Expressions() {
  return (
    <Scene
      chapter="4.Iconographie"
      screens={4}
      tone="dark"
      className="b-expressions"
    >
      <div className="b-faces">
        {[1, 2, 3, 4, 5, 6].map((n, i) => (
          <div
            key={n}
            className="b-seg b-roll"
            style={seg(i * 0.05 - 0.26, 0.14 + i * 0.05, {
              '--way': i % 2 ? 1 : -1,
            })}
          >
            <Ink name={`expression-${n}`} ratio={1} />
          </div>
        ))}
      </div>
      <div className="b-columns">
        {FACES_TEXT.map((text, i) => (
          <Words
            key={text}
            from={0.42 + i * 0.16}
            to={0.6 + i * 0.16}
            className="b-note"
          >
            {text}
          </Words>
        ))}
      </div>
    </Scene>
  );
}

/** The shapes of page 14, one drawing each, in a box of 200. */
const SHAPES = [
  <>
    <rect x="12" y="34" width="132" height="86" />
    <rect x="102" y="102" width="74" height="48" />
  </>,
  <>
    <circle cx="100" cy="100" r="78" />
    {[0, 45, 90, 135].map((a) => (
      <ellipse
        key={a}
        cx="100"
        cy="100"
        rx="78"
        ry="28"
        transform={`rotate(${a} 100 100)`}
      />
    ))}
  </>,
  <>
    <circle cx="100" cy="100" r="66" />
    <circle cx="100" cy="100" r="57" />
  </>,
  <>
    <circle cx="76" cy="64" r="54" />
    <path d="M118 98L160 128V178" />
    <rect x="152" y="178" width="16" height="16" />
  </>,
  <>
    <circle cx="72" cy="100" r="50" />
    <circle cx="134" cy="100" r="43" />
  </>,
  <path key="cross" d="M20 100H180M100 28V172" />,
  <>
    <circle cx="100" cy="100" r="62" />
    <path d="M38 100H162M100 38V162" />
  </>,
  <>
    <path d="M12 100H78M122 100H188M100 12V78M100 122V188" />
    <circle cx="100" cy="100" r="5" />
  </>,
  <>
    <ellipse cx="100" cy="100" rx="92" ry="48" />
    <ellipse cx="100" cy="100" rx="66" ry="48" />
    <ellipse cx="100" cy="100" rx="34" ry="48" />
    <path d="M8 100H192M30 68Q100 82 170 68M30 132Q100 118 170 132" />
  </>,
  <>
    <ellipse cx="100" cy="100" rx="92" ry="48" />
    <ellipse cx="100" cy="100" rx="74" ry="48" />
    <circle cx="100" cy="100" r="48" />
  </>,
  <path
    key="corners"
    d="M76 30V62M124 30V62M76 138V170M124 138V170M30 76H62M30 124H62M138 76H170M138 124H170"
  />,
  <>
    <circle cx="66" cy="100" r="36" />
    <circle cx="142" cy="100" r="36" className="b-solid" />
  </>,
];

export function Elements() {
  return (
    <Scene
      chapter="4.Iconographie"
      screens={3.4}
      tone="dark"
      className="b-elements"
    >
      <div aria-hidden="true" className="b-shapes">
        {SHAPES.map((shape, i) => (
          <svg
            key={i}
            viewBox="0 0 200 200"
            className="b-seg b-draw"
            style={seg(i * 0.045 - 0.12, 0.14 + i * 0.045, { '--i': i })}
          >
            {shape}
          </svg>
        ))}
      </div>
      <Words from={0.45} to={0.9} className="b-note">
        {ELEMENTS}
      </Words>
    </Scene>
  );
}

export function Celery() {
  return (
    <Scene chapter="4.Iconographie" screens={3.8} className="b-centre">
      <div className="b-herb">
        <div className="b-seg b-herb-photo" style={seg(-0.12, 0.24)}>
          <Photo
            name="botanique-2"
            alt="Du céleri derrière une vitre embuée."
          />
        </div>
        <svg aria-hidden="true" viewBox="0 0 136 160" className="b-herb-arrow">
          <path
            d="M1 159C1 159 54 30 135 1"
            pathLength={1}
            className="b-seg b-line-draw"
            style={seg(0.3, 0.42)}
          />
        </svg>
        <div className="b-seg b-write b-herb-name" style={seg(0.38, 0.5)}>
          <svg
            viewBox={HAND.celery.viewBox}
            role="img"
            aria-label="Céleri branche"
          >
            <path d={HAND.celery.d} fill="currentColor" />
          </svg>
        </div>
        <div className="b-herb-text">
          <Words from={0.3} to={0.72} className="b-note">
            {CELERY}
          </Words>
          <svg
            role="img"
            aria-label="Batch n° 2/100"
            viewBox={HAND.batch.viewBox}
            className="b-herb-batch"
          >
            <g className="b-seg b-write" style={seg(0.62, 0.82)}>
              <path d={HAND.batch.d} fill="currentColor" />
            </g>
            <g className="b-seg b-write" style={seg(0.78, 0.94)}>
              <path d={HAND.circle} fill="currentColor" />
            </g>
          </svg>
        </div>
      </div>
    </Scene>
  );
}
