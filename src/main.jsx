import { StrictMode, Suspense, lazy } from 'react';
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
const PhotoPortfolio = lazy(() => import('./pages/portfolio/photo-portfolio.jsx'));
const Video = lazy(() => import('./pages/video.jsx'));
const DesignWeb = lazy(() => import('./pages/design-web.jsx'));
const About = lazy(() => import('./pages/about.jsx'));
const Contact = lazy(() => import('./pages/contact.jsx'));
const Blog = lazy(() => import('./pages/blog.jsx'));
const BlogPost = lazy(() => import('./pages/blog-post.jsx'));
// Not for visitors: the blog tile's picture is a screenshot of this
// (development only, see pages/blog-cover.jsx): left out of the build.
const BlogCover = import.meta.env.DEV ? lazy(() => import('./pages/blog-cover.jsx')) : null;
const PrivacyPolicy = lazy(() => import('./pages/legal/privacy-policy.jsx'));
const Terms = lazy(() => import('./pages/legal/terms.jsx'));
const CookiePolicy = lazy(() => import('./pages/legal/cookie-policy.jsx'));
const Login = lazy(() => import('./pages/login.jsx'));
// The blog editor (signed in): its own plain pages, outside the layout
const Admin = lazy(() => import('./pages/admin/admin.jsx'));
const PostList = lazy(() => import('./pages/admin/post-list.jsx'));
const PostEditor = lazy(() => import('./pages/admin/post-editor.jsx'));
const WritingStyle = lazy(() => import('./pages/admin/writing-style.jsx'));

// Only AOS's CSS is used; the reveal itself is driven by layout.jsx.
import 'aos/dist/aos.css';

// Inter, served from the site itself (no request to Google Fonts)
import '@fontsource-variable/inter';
import './index.css';
import './i18n/index.js';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/nl" replace />,
  },
  // Development only: never built into the live site.
  ...(import.meta.env.DEV ? [{ path: '/blog-cover', element: <BlogCover /> }] : []),
  {
    path: '/:lang',
    element: <LanguageWrapper />,
    errorElement: <NotFound />,
    children: [
      // One screen of its own (the print pile and the card, under the
      // navbar): outside the layout, so no intro, footer or page scroll.
      {
        path: 'login',
        element: (
          <Suspense fallback={<div className="h-dvh bg-white" />}>
            <Login />
          </Suspense>
        ),
      },
      // The editor's live preview frame: the post page on its own
      {
        path: 'admin-live',
        element: (
          <Suspense fallback={<div className="h-dvh bg-neutral-900" />}>
            <BlogPost live />
          </Suspense>
        ),
      },
      {
        path: 'admin',
        element: (
          <Suspense fallback={<div className="h-dvh bg-neutral-950" />}>
            <Admin />
          </Suspense>
        ),
        children: [
          { index: true, element: <PostList /> },
          { path: 'new', element: <PostEditor /> },
          { path: 'style', element: <WritingStyle /> },
          { path: ':id', element: <PostEditor /> },
        ],
      },
      {
        element: <Layout />,
        children: [
          { index: true, element: <Home /> },

          // One photo portfolio: the three categories share a switcher.
          {
            path: 'foto',
            element: <PhotoPortfolio />,
            children: [
              { index: true, element: <Navigate to="event" replace /> },
              { path: 'event', element: <Event /> },
              { path: 'nightlife', element: <Nightlife /> },
            ],
          },

          { path: 'video', element: <Video /> },
          { path: 'design-web', element: <DesignWeb /> },

          { path: 'about', element: <About /> },
          { path: 'contact', element: <Contact /> },

          { path: 'blog', element: <Blog /> },
          { path: 'blog/:slug', element: <BlogPost /> },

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
    <SimpleBar style={{ maxHeight: '100dvh' }}>
      <RouterProvider router={router} />
    </SimpleBar>
  </StrictMode>,
);
