import AppShell from '@/app/AppShell';
import { I18nProvider } from '@/i18n/I18nProvider';

function App() {
  return <I18nProvider><AppShell /></I18nProvider>;
}

export default App;
