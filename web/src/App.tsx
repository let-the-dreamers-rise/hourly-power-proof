// SPDX-License-Identifier: Apache-2.0
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { useRoute } from './lib/route';
import { Demo } from './pages/Demo';
import { Home } from './pages/Home';

export const App = () => {
  const route = useRoute();
  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => {
        e.preventDefault();
        document.getElementById('main')?.focus();
      }}>
        Skip to content
      </a>
      <Header route={route} />
      <main id="main" tabIndex={-1}>
        {route === 'demo' ? <Demo /> : <Home />}
      </main>
      <Footer />
    </>
  );
};
