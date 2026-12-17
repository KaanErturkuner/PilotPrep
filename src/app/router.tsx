import { createHashRouter, Navigate } from 'react-router';
import { Layout } from '../features/shell/Layout';
import { PlaceholderPage } from '../features/shell/PlaceholderPage';
import { HomePage } from '../features/home/HomePage';
import { FlightDeckPage } from '../features/deck/FlightDeckPage';
import { SettingsPage } from '../features/settings/SettingsPage';

/** Routes follow docs/03-mimari.md §3. Module screens are placeholders until their stage. */
export const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'brief', element: <PlaceholderPage titleKey="nav.brief" /> },
      { path: 'brief/archive', element: <PlaceholderPage titleKey="nav.brief" /> },
      { path: 'checkride', element: <PlaceholderPage titleKey="nav.checkride" /> },
      {
        path: 'checkride/session/:sessionId',
        element: <PlaceholderPage titleKey="nav.checkride" />,
      },
      {
        path: 'checkride/report/:sessionId',
        element: <PlaceholderPage titleKey="nav.checkride" />,
      },
      { path: 'checkride/stories', element: <PlaceholderPage titleKey="nav.checkride" /> },
      { path: 'rfw', element: <PlaceholderPage titleKey="nav.rfw" /> },
      { path: 'rfw/session/:sessionId', element: <PlaceholderPage titleKey="nav.rfw" /> },
      { path: 'rfw/summary/:sessionId', element: <PlaceholderPage titleKey="nav.rfw" /> },
      { path: 'blackbox', element: <PlaceholderPage titleKey="nav.blackbox" /> },
      { path: 'blackbox/:caseId', element: <PlaceholderPage titleKey="nav.blackbox" /> },
      { path: 'deck', element: <FlightDeckPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/" replace state={{ notFound: true }} /> },
    ],
  },
]);
