import { Link, Navigate, useParams } from 'react-router';

import { CircledLink, RingedWord } from '@aphralab/design';

import { PageShell } from '../components/PageShell';
import { findTopic } from '../content/technique';

export default function TechniqueTopic() {
  const topic = findTopic(useParams().slug);
  if (!topic) return <Navigate to="/technique" replace />;

  return (
    <PageShell title="La technique">
      <article className="flex flex-col items-center gap-12">
        <RingedWord as="h2" className="justify-center">
          {topic.title}
        </RingedWord>
        <img
          src={topic.image}
          width={topic.width}
          height={topic.height}
          alt={topic.alt}
          className="h-auto max-h-[55vh] w-auto max-w-full"
        />
        <CircledLink asChild shape={2} className="px-2 font-mono text-nav">
          <Link to="/technique">← LA TECHNIQUE</Link>
        </CircledLink>
      </article>
    </PageShell>
  );
}
