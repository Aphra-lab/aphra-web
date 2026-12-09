import { Navigate, useParams } from 'react-router';

import { CircledWord } from '../components/CircledWord';
import { PageShell } from '../components/PageShell';
import { findTopic } from '../content/technique';

export default function TechniqueTopic() {
  const topic = findTopic(useParams().slug);
  if (!topic) return <Navigate to="/technique" replace />;

  return (
    <PageShell title="La technique" titleTo="/technique">
      <article className="flex flex-col items-center gap-12">
        <CircledWord as="h1" className="text-nav">
          {topic.title}
        </CircledWord>
        <img
          src={topic.image}
          width={topic.width}
          height={topic.height}
          alt={topic.alt}
          className="h-auto max-h-[55vh] w-auto max-w-full"
        />
      </article>
    </PageShell>
  );
}
