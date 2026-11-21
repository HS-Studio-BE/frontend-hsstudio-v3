import { StrictMode, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';

import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';

import Layout from './components/layout.jsx';
import NotFound from './components/not-found.jsx';
import LanguageWrapper from './components/language-wrapper.jsx';

// Pages are split into their own chunks, so a visitor only downloads the
// code (and imported images) for the page they actually open.
const Home = lazy(() => import('./pages/home.jsx'));
const Event = lazy(() => import('./pages/portfolio/event.jsx'));
const Nightlife = lazy(() => import('./pages/portfolio/nightlife.jsx'));
const Sport = lazy(() => import('./pages/portfolio/sport.jsx'));
const About = lazy(() => import('./pages/about.jsx'));
const Contact = lazy(() => import('./pages/contact.jsx'));
const ComingSoon = lazy(() => import('./components/coming-soon.jsx'));
const PrivacyPolicy = lazy(() => import('./pages/legal/privacy-policy.jsx'));
const Terms = lazy(() => import('./pages/legal/terms.jsx'));
const CookiePolicy = lazy(() => import('./pages/legal/cookie-policy.jsx'));

// Only AOS's CSS is used; the reveal itself is driven by layout.jsx.
import 'aos/dist/aos.css';

import './index.css';
import './i18n/index.js';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/nl" replace />,
  },
  {
    path: '/:lang',
    element: <LanguageWrapper />,
    errorElement: <NotFound />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Home /> },

          { path: 'foto/event', element: <Event /> },
          { path: 'foto/nightlife', element: <Nightlife /> },
          { path: 'foto/sport', element: <Sport /> },

          { path: 'about', element: <About /> },
          { path: 'contact', element: <Contact /> },

          // The blog is still being built.
          { path: 'blog', element: <ComingSoon /> },
          { path: 'blog/:slug', element: <ComingSoon /> },

          { path: 'privacy-policy', element: <PrivacyPolicy /> },
          { path: 'terms', element: <Terms /> },
          { path: 'cookie-policy', element: <CookiePolicy /> },

          // Unknown URLs inside a language get the site's own 404 page
          // (with navbar and footer) instead of the router's default error.
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);

// Prerendered pages (scripts/prerender.mjs) ship static <head> tags for
// crawlers; the <Seo> component renders live ones, so drop the static copies
// to avoid duplicate titles/canonicals after client-side navigation.
document.querySelectorAll('[data-seo="static"]').forEach((el) => el.remove());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SimpleBar style={{ maxHeight: '100vh' }}>
      <RouterProvider router={router} />
    </SimpleBar>
  </StrictMode>,
);
