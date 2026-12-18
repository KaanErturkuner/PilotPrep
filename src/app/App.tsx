import { RouterProvider } from 'react-router';
import { I18nProvider } from '../i18n/I18nProvider';
import { detectLang } from '../i18n/detectLang';
import { router } from './router';
import { ProgressProvider } from './ProgressContext';

export function App() {
  return (
    <ProgressProvider defaultLang={detectLang()}>
      <I18nProvider>
        <RouterProvider router={router} />
      </I18nProvider>
    </ProgressProvider>
  );
}
