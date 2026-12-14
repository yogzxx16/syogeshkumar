import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom';
import { Home } from '@/pages/Home';

const WorkDetail = lazy(() =>
  import('@/pages/WorkDetail').then((m) => ({ default: m.WorkDetail })),
);
const NotFound = lazy(() =>
  import('@/pages/NotFound').then((m) => ({ default: m.NotFound })),
);

interface RouterLocationState {
  backgroundLocation?: Location;
}

export function AppRoutes() {
  const location = useLocation();
  const state = location.state as RouterLocationState | null;

  return (
    <Suspense fallback={<div className="min-h-[100svh] bg-paper" />}>
      <Routes location={state?.backgroundLocation || location}>
        <Route path="/" element={<Home />} />
        <Route path="/work/cineverse" element={<Navigate to="/work/ciniverse" replace />} />
        <Route path="/work/:slug" element={<WorkDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      {state?.backgroundLocation && (
        <Routes>
          <Route path="/work/cineverse" element={<Navigate to="/work/ciniverse" replace />} />
          <Route path="/work/:slug" element={<WorkDetail isOverlay />} />
        </Routes>
      )}
    </Suspense>
  );
}
