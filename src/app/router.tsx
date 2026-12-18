import { createHashRouter, Navigate, type LazyRouteFunction, type RouteObject } from 'react-router';
import { Layout } from '../features/shell/Layout';
import { HomePage } from '../features/home/HomePage';
import { PlaceholderPage } from '../features/shell/PlaceholderPage';

/**
 * Routes follow docs/03-mimari.md §3. Every screen except home is loaded on demand, so the
 * content banks (RFW, checkride, black box) stay out of the first download (A7-05).
 */
function screen<K extends string>(
  load: () => Promise<Record<K, React.ComponentType>>,
  name: K,
): LazyRouteFunction<RouteObject> {
  return async () => {
    const mod = await load();
    return { Component: mod[name] };
  };
}

export const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'brief', lazy: screen(() => import('../features/brief/BriefPage'), 'BriefPage') },
      {
        path: 'brief/archive',
        lazy: screen(() => import('../features/brief/BriefArchivePage'), 'BriefArchivePage'),
      },
      {
        path: 'checkride',
        lazy: screen(() => import('../features/checkride/CheckridePage'), 'CheckridePage'),
      },
      {
        path: 'checkride/session/:sessionId',
        lazy: screen(
          () => import('../features/checkride/CheckrideSessionPage'),
          'CheckrideSessionPage',
        ),
      },
      {
        path: 'checkride/report/:sessionId',
        lazy: screen(
          () => import('../features/checkride/CheckrideSessionPage'),
          'CheckrideReportPage',
        ),
      },
      {
        path: 'checkride/stories',
        lazy: screen(() => import('../features/checkride/StoriesEditor'), 'StoriesEditor'),
      },
      { path: 'rfw', element: <PlaceholderPage titleKey="nav.rfw" /> },
      { path: 'rfw/session/:sessionId', element: <PlaceholderPage titleKey="nav.rfw" /> },
      { path: 'rfw/summary/:sessionId', element: <PlaceholderPage titleKey="nav.rfw" /> },
      {
        path: 'blackbox',
        lazy: screen(() => import('../features/blackbox/BlackBoxListPage'), 'BlackBoxListPage'),
      },
      {
        path: 'blackbox/:caseId',
        lazy: screen(() => import('../features/blackbox/BlackBoxCasePage'), 'BlackBoxCasePage'),
      },
      {
        path: 'deck',
        lazy: screen(() => import('../features/deck/FlightDeckPage'), 'FlightDeckPage'),
      },
      {
        path: 'settings',
        lazy: screen(() => import('../features/settings/SettingsPage'), 'SettingsPage'),
      },
      { path: '*', element: <Navigate to="/" replace state={{ notFound: true }} /> },
    ],
  },
]);
