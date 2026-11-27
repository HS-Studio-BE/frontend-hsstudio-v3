import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Plus } from 'lucide-react';

import { listPosts } from '../../api/admin.js';
import { fileUrl } from '../../api/blog.js';

const TYPES = { journal: 'Journal', story: 'Story', photo: 'Album' };

/** Every post, drafts too, newest first. */
export default function PostList() {
  const { lang } = useParams();
  const [posts, setPosts] = useState();
  const [error, setError] = useState(null);

  useEffect(() => {
    listPosts().then(setPosts, (e) => setError(e.message));
  }, []);

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Posts</h1>
        <Link
          to={`/${lang}/admin/new`}
          className="inline-flex items-center gap-1.5 rounded-md bg-gold-300 px-3 py-1.5 text-sm font-medium text-neutral-950 hover:bg-gold-200"
        >
          <Plus className="size-4" aria-hidden="true" /> New post
        </Link>
      </div>

      {error ? <p className="text-red-300">{error}</p> : null}
      {!posts && !error ? <p className="text-white/40">Loading…</p> : null}
      {posts?.length === 0 ? <p className="text-white/40">No posts yet.</p> : null}

      <ul className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10">
        {posts?.map((p) => (
          <li key={p.id}>
            <Link to={`/${lang}/admin/${p.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-white/5">
              <div className="size-12 shrink-0 overflow-hidden rounded bg-white/5">
                {p.cover ? <img src={fileUrl(p.cover)} alt="" className="size-full object-cover" loading="lazy" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{p.title?.[lang] || p.title?.nl || p.slug}</p>
                <p className="text-xs text-white/40">
                  {TYPES[p.type]} · {p.date} · {p.slug}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  p.status === 'published' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-white/60'
                }`}
              >
                {p.status === 'published' ? 'Published' : 'Draft'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
