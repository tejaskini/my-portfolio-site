import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { assetUrl, fmtDate, useApi } from '../api.js';
import Markdown from '../components/Markdown.jsx';

export default function BlogPost() {
  const { slug } = useParams();
  const { data: b, error } = useApi(`/blogs/${slug}`);
  if (error) return <p className="py-32 text-center text-zinc-500">Post not found.</p>;
  if (!b) return <p className="py-32 text-center text-zinc-500">Loading…</p>;
  return (
    <article className="mx-auto max-w-3xl py-16">
      <Link to="/blog" className="mb-8 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-indigo-500"><ArrowLeft size={16} />All posts</Link>
      <p className="text-sm text-zinc-500">{fmtDate(b.publishedAt, { dateStyle: 'long' })}</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight">{b.title}</h1>
      <div className="mt-3 flex gap-2">{b.tags?.map((t) => <span key={t} className="text-sm text-indigo-500">#{t}</span>)}</div>
      {b.coverImage && <img src={assetUrl(b.coverImage)} alt="" className="mt-8 w-full rounded-2xl" />}
      <Markdown className="mt-10">{b.content}</Markdown>
    </article>
  );
}
