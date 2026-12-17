import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from './Footer.jsx';
import { Header } from './Header.jsx';

/** Shared page shell: header + routed page + footer. */
export function Layout() {
  const { pathname } = useLocation();

  // Scroll to top whenever the page changes.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="app">
      <Header />
      <main className="main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
