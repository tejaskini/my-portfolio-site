import { Link } from 'react-router-dom';
import { assetUrl, fmtDate, useApi } from '../api.js';
import Section from '../components/Section.jsx';

export default function Blog() {
  const { data: blogs } = useApi('/blogs');
  return (
    <Section title="Blog" subtitle="Notes on building software">
      {!blogs ? <p className="text-zinc-500">Loading…</p> : blogs.length === 0 ? <p className="text-zinc-500">No posts yet.</p> : (
        <div className="space-y-6">
          {blogs.map((b) => (
            <Link key={b._id} to={`/blog/${b.slug}`} className="card flex flex-col gap-6 transition hover:-translate-y-0.5 sm:flex-row">
              {b.coverImage && <img src={assetUrl(b.coverImage)} alt="" className="h-40 w-full rounded-xl object-cover sm:w-60" />}
              <div>
                <p className="text-xs text-zinc-500">{fmtDate(b.publishedAt, { dateStyle: 'medium' })}</p>
                <h2 className="mt-1 text-xl font-semibold">{b.title}</h2>
                <p className="mt-2 text-zinc-500">{b.excerpt}</p>
                <div className="mt-3 flex gap-2">{b.tags?.map((t) => <span key={t} className="text-xs text-indigo-500">#{t}</span>)}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Section>
  );
}
