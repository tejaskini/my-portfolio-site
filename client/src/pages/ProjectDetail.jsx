import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Code2, ExternalLink } from 'lucide-react';
import { assetUrl, useApi } from '../api.js';
import Markdown from '../components/Markdown.jsx';

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: p, error } = useApi(`/projects/${slug}`);
  if (error) return <p className="py-32 text-center text-zinc-500">Project not found.</p>;
  if (!p) return <p className="py-32 text-center text-zinc-500">Loading…</p>;
  return (
    <article className="mx-auto max-w-3xl py-16">
      <Link to="/#projects" className="mb-8 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-indigo-500"><ArrowLeft size={16} />All projects</Link>
      <h1 className="text-4xl font-extrabold tracking-tight">{p.title}</h1>
      <p className="mt-3 text-lg text-zinc-500">{p.summary}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn-primary"><ExternalLink size={16} />Live Demo</a>}
        {p.sourceUrl && <a href={p.sourceUrl} target="_blank" rel="noreferrer" className="btn-ghost"><Code2 size={16} />Source Code</a>}
      </div>
      <div className="mt-6 flex flex-wrap gap-1.5">
        {p.techStack?.map((t) => <span key={t} className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-sm text-indigo-600 dark:text-indigo-300">{t}</span>)}
      </div>
      {p.coverImage && <img src={assetUrl(p.coverImage)} alt={p.title} className="mt-10 w-full rounded-2xl border border-zinc-200 dark:border-zinc-800" />}
      <Markdown className="mt-10">{p.description}</Markdown>
    </article>
  );
}
