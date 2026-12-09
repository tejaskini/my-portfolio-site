import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Code2, ExternalLink } from 'lucide-react';
import { assetUrl } from '../api.js';
import SpotlightCard from './SpotlightCard.jsx';

export default function ProjectCard({ p, index = 0 }) {
  return (
    <SpotlightCard
      tilt
      className="group flex flex-col overflow-hidden !p-0"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.12 }}
    >
      <Link to={`/projects/${p.slug}`} className="relative block aspect-video overflow-hidden bg-gradient-to-br from-indigo-600/30 via-violet-600/20 to-fuchsia-600/30">
        {p.coverImage
          ? <img src={assetUrl(p.coverImage)} alt={p.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
          : <div className="flex h-full items-center justify-center font-display text-6xl font-bold text-white/20 transition duration-700 group-hover:scale-125">{p.title[0]}</div>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
        <ArrowUpRight className="absolute right-4 top-4 translate-y-2 text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100" />
        {p.featured && <span className="absolute left-4 top-4 rounded-full bg-black/50 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur">★ Featured</span>}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-semibold transition group-hover:text-violet-500 dark:group-hover:text-violet-300">{p.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">{p.summary}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.techStack?.map((t) => <span key={t} className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-0.5 text-xs text-violet-600 dark:text-violet-300">{t}</span>)}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn-primary !px-3 !py-1.5"><ExternalLink size={14} />Live Demo</a>}
          {p.sourceUrl && <a href={p.sourceUrl} target="_blank" rel="noreferrer" className="btn-ghost !px-3 !py-1.5"><Code2 size={14} />Source</a>}
          <Link to={`/projects/${p.slug}`} className="btn-ghost !px-3 !py-1.5"><BookOpen size={14} />Explain</Link>
        </div>
      </div>
    </SpotlightCard>
  );
}
