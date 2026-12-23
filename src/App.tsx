import { useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Studio from './pages/Studio';
import ToolWorkspace from './pages/ToolWorkspace';
import About from './pages/About';
import Admin from './pages/Admin';
import { ADMIN_ALLOWED, IS_ADMIN_HOST } from './lib/host';

const BASE_CANONICAL = 'https://studio.mxsourav.dev';
const ROUTE_CANONICALS = new Set([
  '/',
  '/studio',
  '/tools/forge',
  '/tools/stl-hub',
  '/tools/filament-calc',
  '/tools/print-estimator',
  '/about',
]);

function RouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);

    const robotsMeta = document.querySelector('meta[name="robots"]');
    const googlebotMeta = document.querySelector('meta[name="googlebot"]');
    const canonicalLink = document.querySelector('link[rel="canonical"]');

    if (IS_ADMIN_HOST || pathname.startsWith('/admin')) {
      robotsMeta?.setAttribute('content', 'noindex, nofollow, noarchive');
      googlebotMeta?.setAttribute('content', 'noindex, nofollow, noarchive');
      canonicalLink?.remove();
      return;
    }

    robotsMeta?.setAttribute('content', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    googlebotMeta?.setAttribute('content', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

    const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
    const targetCanonical = ROUTE_CANONICALS.has(normalized)
      ? `${BASE_CANONICAL}${normalized}`
      : `${BASE_CANONICAL}/`;

    if (canonicalLink) {
      canonicalLink.setAttribute('href', targetCanonical);
    } else {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = targetCanonical;
      document.head.appendChild(link);
    }
  }, [pathname]);
  return null;
}

/**
 * Domain isolation: on admin.* hosts (admin.mxsourav.dev) the admin panel
 * renders at the clean root URL — every path serves it, the store never
 * appears there. On store domains /admin redirects home (no admin surface),
 * while localhost keeps both sides reachable for development.
 */
function AppRoutes() {
  if (IS_ADMIN_HOST) {
    return (
      <Routes>
        <Route path="*" element={<Admin />} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/studio" element={<Studio />} />
      <Route path="/tools/:toolId" element={<ToolWorkspace />} />
      <Route path="/about" element={<About />} />
      {ADMIN_ALLOWED ? (
        <Route path="/admin" element={<Admin />} />
      ) : (
        <Route path="/admin" element={<Navigate to="/" replace />} />
      )}
      <Route path="*" element={<Home />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteMeta />
      <AppRoutes />
      <Analytics />
    </BrowserRouter>
  );
}
