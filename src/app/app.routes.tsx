import { lazy, Suspense } from 'react';
import { Alert } from '@mui/material';
import { Navigate, Route, Routes } from 'react-router-dom';
import type { User } from './shared/application/session';

const Editions = lazy(
  () =>
    import('./features/editions/presentation/edition-library/edition-library'),
);
const Runs = lazy(
  () => import('./features/runs/presentation/report-runs/report-runs'),
);
export function AppRoutes({ user }: { user: User }) {
  const read = user.roles.includes('Reports.Read'),
    generate = user.roles.includes('Reports.Generate');
  const denied = (
    <Alert severity="warning">
      Your account does not have permission to view this page.
    </Alert>
  );
  return (
    <Suspense
      fallback={
        <div role="status" className="state">
          Loading workspace…
        </div>
      }
    >
      <Routes>
        <Route path="/editions" element={read ? <Editions /> : denied} />
        <Route
          path="/runs"
          element={generate ? <Runs accountId={user.id} /> : denied}
        />
        <Route
          path="*"
          element={
            <Navigate
              to={read ? '/editions' : generate ? '/runs' : '/editions'}
              replace
            />
          }
        />
      </Routes>
    </Suspense>
  );
}
