import { cn } from '../utils/cn';
import { vars } from '../utils/plan';
import { THEMES, type ThemeName } from './content';
import { Photo, Scene, Words } from './Scene';
import { seg } from './seg';

function Caption({ theme, from }: { theme: ThemeName; from: number }) {
  const { title, text } = THEMES[theme];
  return (
    <div className="b-seg b-caption" style={seg(from, from + 0.12)}>
      <h3>{title}</h3>
      <Words from={from + 0.04} to={from + 0.3} className="b-note">
        {text}
      </Words>
    </div>
  );
}

/** One photograph opens until it fills the screen, three others pass over it. */
export function Opening({
  theme,
  main,
  round = false,
}: {
  theme: ThemeName;
  /** The photograph that opens, from 1 to 4. */
  main: number;
  round?: boolean;
}) {
  const { title, photos } = THEMES[theme];
  const others = [1, 2, 3, 4].filter((n) => n !== main);
  return (
    <Scene chapter="5.Imagerie" screens={4.6} className="b-opening">
      <div
        className={cn('b-seg b-open', round && 'b-open-round')}
        style={seg(0, 0.34)}
      >
        <Photo name={`${theme}-${main}`} alt={photos[main - 1]} />
      </div>
      <p aria-hidden="true" className="b-seg b-theme" style={seg(0.12, 0.34)}>
        {title}
      </p>
      {others.map((n, i) => (
        <div
          key={n}
          className={`b-seg b-pass b-pass-${i + 1}`}
          style={seg(0.32 + i * 0.1, 0.86 + i * 0.07)}
        >
          <Photo name={`${theme}-${n}`} alt={photos[n - 1]} />
        </div>
      ))}
      <Caption theme={theme} from={0.62} />
    </Scene>
  );
}

/** Four columns of photographs sliding against each other. */
export function Columns({ theme }: { theme: ThemeName }) {
  const { title, photos } = THEMES[theme];
  return (
    <Scene chapter="5.Imagerie" screens={4} tone="dark" className="b-wall">
      {[0, 1, 2, 3].map((column) => (
        <div
          key={column}
          className="b-wall-column"
          style={vars({ '--way': column % 2 ? 1 : -1 })}
        >
          {[0, 1, 2, 3, 4, 5].map((row) => {
            const n = ((column + row * 3) % 4) + 1;
            return (
              <Photo
                key={row}
                name={`${theme}-${n}`}
                alt={column === 0 && row < 4 ? photos[n - 1] : ''}
              />
            );
          })}
        </div>
      ))}
      <p aria-hidden="true" className="b-seg b-theme" style={seg(0.05, 0.3)}>
        {title}
      </p>
      <Caption theme={theme} from={0.5} />
    </Scene>
  );
}

const STRIPS = 9;

/** The photograph comes through fluted glass, strip after strip. */
export function Fluted({
  theme,
  order,
}: {
  theme: ThemeName;
  order: number[];
}) {
  const { title, photos } = THEMES[theme];
  return (
    <Scene chapter="5.Imagerie" screens={5} tone="dark" className="b-fluted">
      {order.map((n, layer) => (
        <div key={n} role="img" aria-label={photos[n - 1]} className="b-panes">
          {Array.from({ length: STRIPS }, (_, i) => {
            const start = layer * 0.2 + ((i * 4) % STRIPS) * 0.008;
            return (
              <div
                key={i}
                className="b-seg b-pane"
                style={seg(layer ? start : -1, layer ? start + 0.16 : 0, {
                  '--i': i,
                  '--strips': STRIPS,
                  '--way': i % 2 ? 1 : -1,
                })}
              >
                <div
                  style={{
                    backgroundImage: `url(/images/marque/${theme}-${n}.webp)`,
                  }}
                />
              </div>
            );
          })}
        </div>
      ))}
      <p aria-hidden="true" className="b-seg b-theme" style={seg(0.02, 0.18)}>
        {title}
      </p>
      <Caption theme={theme} from={0.72} />
    </Scene>
  );
}
