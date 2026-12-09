import { PageShell } from '../components/PageShell';

const FRAMES = 8;

export default function Articles() {
  return (
    <PageShell title="Articles">
      <p className="sr-only">Les articles arrivent bientôt.</p>
      <ul
        aria-hidden="true"
        className="mx-auto grid max-w-7xl grid-cols-2 gap-3 lg:grid-cols-4"
      >
        {Array.from({ length: FRAMES }, (_, i) => (
          <li key={i} className="border border-ink p-3 pb-12 md:p-4 md:pb-16">
            <div className="aspect-[179/159] border border-ink" />
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
