import { RouterProvider } from 'react-router';
import { I18nProvider } from '../i18n/I18nProvider';
import { router } from './router';

export function App() {
  return (
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>
  );
}
