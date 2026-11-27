import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { LogOut } from 'lucide-react';

import { getToken, me, signOut } from '../../api/admin.js';

/**
 * The blog editor's frame (/:lang/admin): checks who's signed in (or sends
 * you to the login page) and puts a plain bar above the list or the post.
 */
export default function Admin() {
  const { lang } = useParams();
  const navigate = useNavigate();
  // A post being edited gets the whole width (the preview sits next to it)
  const wide = /\/admin\/(new|\d+)$/.test(useLocation().pathname);
  // undefined while checking, null when nobody is signed in
  const [user, setUser] = useState(getToken() ? undefined : null);

  useEffect(() => {
    if (!getToken()) return;
    me().then(setUser, () => setUser(null));
  }, []);

  if (user === null) return <Navigate to={`/${lang}/login`} replace />;

  const leave = () => {
    signOut();
    navigate(`/${lang}/login`);
  };

  return (
    <div className="min-h-dvh bg-neutral-950 text-white">
      <title>Blog editor | HS Studio</title>
      <meta name="robots" content="noindex, nofollow" />
      <header className="sticky top-0 z-20 border-b border-white/10 bg-neutral-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
          <Link to={`/${lang}/admin`} className="text-sm font-semibold">
            HS Studio <span className="text-white/40">· Blog editor</span>
          </Link>
          <div className="flex items-center gap-4 text-sm text-white/60">
            <Link to={`/${lang}/admin/style`} className="hover:text-white">
              Writing style
            </Link>
            <Link to={`/${lang}/blog`} className="hover:text-white">
              View blog
            </Link>
            {user ? <span className="hidden sm:inline">{user.name}</span> : null}
            <button type="button" onClick={leave} className="inline-flex cursor-pointer items-center gap-1.5 hover:text-white">
              <LogOut className="size-4" aria-hidden="true" /> Sign out
            </button>
          </div>
        </div>
      </header>
      <main className={`mx-auto px-5 py-8 ${wide ? 'max-w-[1900px]' : 'max-w-5xl'}`}>{user ? <Outlet /> : null}</main>
    </div>
  );
}
