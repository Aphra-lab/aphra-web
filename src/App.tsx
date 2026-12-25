import { Suspense, lazy, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router';

import { AgeGate } from '@aphralab/design';

import Articles from './pages/Articles';
import Contact from './pages/Contact';
import Home from './pages/Home';
import Recipe from './pages/Recipe';
import Recipes from './pages/Recipes';
import Technique from './pages/Technique';
import TechniqueTopic from './pages/TechniqueTopic';

// Long and heavy: loaded only by the visitors who open it.
const TheBrand = lazy(() => import('./pages/TheBrand'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [pathname]);
  return null;
}

export function SiteRoutes() {
  // The envelope always opens on the home page: The Brand is reached from the
  // menu only, never by its address.
  const { key } = useLocation();
  const [arrival] = useState(key);
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/technique" element={<Technique />} />
        <Route path="/technique/:slug" element={<TechniqueTopic />} />
        <Route path="/recettes" element={<Recipes />} />
        <Route path="/recettes/:slug" element={<Recipe />} />
        <Route
          path="/the-brand"
          element={
            key === arrival ? (
              <Navigate to="/" replace />
            ) : (
              <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
                <TheBrand />
              </Suspense>
            )
          }
        />
        <Route path="/articles" element={<Articles />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      {/* The envelope opens on every arrival: OUI is not kept. */}
      <AgeGate remember={false} backdrop="ink" cord={false}>
        <SiteRoutes />
      </AgeGate>
    </BrowserRouter>
  );
}

export default App;
