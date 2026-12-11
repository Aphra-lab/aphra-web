import { Link } from 'react-router';

import { RingedWord } from '@aphralab/design';

import { PageShell } from '../components/PageShell';
import { TECHNIQUE_TOPICS } from '../content/technique';

export default function Technique() {
  return (
    <PageShell title="La technique">
      <ul className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
        {TECHNIQUE_TOPICS.map((topic) => (
          <li key={topic.slug}>
            <Link
              to={`/technique/${topic.slug}`}
              className="group flex h-full flex-col items-center gap-8 border border-ink p-6 outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <RingedWord
                as="h2"
                className="justify-center text-caption md:text-nav"
              >
                {topic.title}
              </RingedWord>
              <span className="relative block aspect-[230/317] w-full border border-ink">
                <img
                  src={topic.image}
                  width={topic.width}
                  height={topic.height}
                  alt={topic.alt}
                  className="absolute inset-[14%] size-[72%] object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
