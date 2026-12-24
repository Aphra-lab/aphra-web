import { Link } from 'react-router';

import { CircledLink } from '@aphralab/design';

import { PageShell } from '../components/PageShell';
import { RecipeCards } from '../components/RecipeCards';
import { RecipeTurntable } from '../components/RecipeTurntable';
import { useWideScreen } from '../hooks/useWideScreen';

/**
 * The four cards of the plan on a wide screen; below, one card in which the
 * bottles turn under the finger. Neither scrolls.
 */
export default function Recipes() {
  const wide = useWideScreen();
  return (
    <PageShell
      title="Recettes"
      height={820}
      oneScreen
      className="flex flex-1 flex-col xl:block xl:flex-none"
      after={
        <p className="h-10 pt-2 text-center xl:pt-4">
          <CircledLink asChild shape={2} className="px-2 font-mono text-nav">
            <Link to="/articles">ARTICLES</Link>
          </CircledLink>
        </p>
      }
    >
      {wide ? <RecipeCards /> : <RecipeTurntable />}
    </PageShell>
  );
}
