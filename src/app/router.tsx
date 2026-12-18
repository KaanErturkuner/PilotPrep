import { createHashRouter, Navigate } from 'react-router';
import { Layout } from '../features/shell/Layout';
import { PlaceholderPage } from '../features/shell/PlaceholderPage';
import { HomePage } from '../features/home/HomePage';
import { FlightDeckPage } from '../features/deck/FlightDeckPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { CheckridePage } from '../features/checkride/CheckridePage';
import {
  CheckrideSessionPage,
  CheckrideReportPage,
} from '../features/checkride/CheckrideSessionPage';
import { StoriesEditor } from '../features/checkride/StoriesEditor';
import { BriefPage } from '../features/brief/BriefPage';
import { BriefArchivePage } from '../features/brief/BriefArchivePage';
import { BlackBoxListPage } from '../features/blackbox/BlackBoxListPage';
import { BlackBoxCasePage } from '../features/blackbox/BlackBoxCasePage';

/** Routes follow docs/03-mimari.md §3. Module screens are placeholders until their stage. */
export const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'brief', element: <BriefPage /> },
      { path: 'brief/archive', element: <BriefArchivePage /> },
      { path: 'checkride', element: <CheckridePage /> },
      { path: 'checkride/session/:sessionId', element: <CheckrideSessionPage /> },
      { path: 'checkride/report/:sessionId', element: <CheckrideReportPage /> },
      { path: 'checkride/stories', element: <StoriesEditor /> },
      { path: 'rfw', element: <PlaceholderPage titleKey="nav.rfw" /> },
      { path: 'rfw/session/:sessionId', element: <PlaceholderPage titleKey="nav.rfw" /> },
      { path: 'rfw/summary/:sessionId', element: <PlaceholderPage titleKey="nav.rfw" /> },
      { path: 'blackbox', element: <BlackBoxListPage /> },
      { path: 'blackbox/:caseId', element: <BlackBoxCasePage /> },
      { path: 'deck', element: <FlightDeckPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/" replace state={{ notFound: true }} /> },
    ],
  },
]);
