import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Award, ArrowRight, BookOpen, Briefcase, Check, Code2, Download, ExternalLink, Globe, GraduationCap, Mail, MapPin, Phone, Send, Sparkles } from 'lucide-react';
import { api, assetUrl, fmtDate, useApi } from '../api.js';
import Section from '../components/Section.jsx';
import Markdown from '../components/Markdown.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';
import { AVAILABILITY } from '../availability.js';

// Types each word, deletes it, moves to the next. One word = type once and stop.
function useTypewriter(words, speed = 70, pause = 1800) {
  const [text, setText] = useState('');
  const key = words.join('|');
  useEffect(() => {
    if (!words.length) return;
    let w = 0, i = 0, del = false, t;
    const tick = () => {
      const word = words[w];
      i += del ? -1 : 1;
      setText(word.slice(0, i));
      if (!del && i === word.length) {
        if (words.length === 1) return;
        del = true;
        t = setTimeout(tick, pause);
        return;
      }
      if (del && i === 0) { del = false; w = (w + 1) % words.length; }
      t = setTimeout(tick, del ? speed / 2 : speed);
    };
    t = setTimeout(tick, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return text;
}

function AnimatedName({ text }) {
  return (
    <motion.h1
      className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl"
      initial="hidden" animate="show"
      variants={{ show: { transition: { staggerChildren: 0.04, delayChildren: 0.3 } } }}
    >
      {text.split(' ').map((word, wi) => (
        <span key={wi} className="mr-[0.25em] inline-block whitespace-nowrap">
          {[...word].map((ch, ci) => (
            <motion.span
              key={ci}
              className="inline-block"
              variants={{ hidden: { opacity: 0, y: 60, rotateX: -90 }, show: { opacity: 1, y: 0, rotateX: 0, transition: { type: 'spring', damping: 12, stiffness: 120 } } }}
            >
              {ch}
            </motion.span>
          ))}
        </span>
      ))}
    </motion.h1>
  );
}

function Hero({ profile, skills }) {
  const roles = (profile.headline || '').split('|').map((s) => s.trim()).filter(Boolean);
  const typed = useTypewriter(roles);
  const status = AVAILABILITY[profile.availability || 'open'];
  const socials = Object.entries(profile.socials || {}).filter(([, url]) => url);
  const chips = skills.slice(0, 4).map((s) => s.name);
  const chipPos = ['-left-6 top-8', '-right-8 top-1/3', '-left-10 bottom-12', '-right-2 bottom-2'];
  const fade = (delay) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay } });

  return (
    <section className="relative flex min-h-[calc(100vh-73px)] flex-col-reverse items-center justify-center gap-14 py-16 md:flex-row md:gap-8">
      <div className="flex-1">
        {status?.text && (
          <motion.div {...fade(0.1)} className={`mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur ${status.pill}`}>
            <span className="relative flex h-2 w-2">
              {status.ping && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${status.ping}`} />}
              <span className={`relative inline-flex h-2 w-2 rounded-full ${status.dot}`} />
            </span>
            {status.text}
          </motion.div>
        )}
        <motion.p {...fade(0.2)} className="mb-3 text-lg text-zinc-500 dark:text-zinc-400">Hi there 👋, I'm</motion.p>
        <AnimatedName text={profile.name || ''} />
        <motion.p {...fade(0.9)} className="mt-5 h-10 font-display text-2xl font-semibold md:text-3xl">
          <span className="gradient-text">{typed}</span><span className="caret ml-0.5 text-violet-500">|</span>
        </motion.p>
        {profile.location && <motion.p {...fade(1)} className="mt-3 flex items-center gap-1.5 text-zinc-500"><MapPin size={16} />{profile.location}</motion.p>}
        <motion.div {...fade(1.1)} className="mt-8 flex flex-wrap gap-3">
          {profile.resumeUrl && <a href={assetUrl(profile.resumeUrl)} target="_blank" rel="noreferrer" className="btn-primary !px-5 !py-3"><Download size={16} />Download Resume</a>}
          <a href="#projects" className="btn-ghost !px-5 !py-3">View my work <ArrowRight size={16} /></a>
        </motion.div>
        {socials.length > 0 && (
          <motion.div {...fade(1.2)} className="mt-6 flex flex-wrap gap-2">
            {socials.map(([name, url]) => (
              <motion.a whileHover={{ y: -3 }} key={name} href={url} target="_blank" rel="noreferrer" className="btn-ghost !rounded-full !px-3 !py-1 capitalize">
                {name === 'github' ? <Code2 size={14} /> : <Globe size={14} />}{name}
              </motion.a>
            ))}
          </motion.div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }}
        className="relative"
      >
        <div className="absolute -inset-10 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 opacity-30 blur-3xl" />
        <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} className="relative">
          <div className="spin-slow absolute -inset-1.5 rounded-full bg-[conic-gradient(from_0deg,#6366f1,#d946ef,#22d3ee,#6366f1)]" />
          {profile.photoUrl
            ? <img src={assetUrl(profile.photoUrl)} alt={profile.name} className="relative h-64 w-64 rounded-full border-4 border-zinc-50 object-cover md:h-80 md:w-80 dark:border-[#05050a]" />
            : <div className="relative flex h-64 w-64 items-center justify-center rounded-full border-4 border-zinc-50 bg-gradient-to-br from-indigo-600 to-fuchsia-600 font-display text-8xl font-bold text-white md:h-80 md:w-80 dark:border-[#05050a]">{profile.name?.[0]}</div>}
        </motion.div>
        {chips.map((c, i) => (
          <motion.span
            key={c}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1, y: [0, i % 2 ? 10 : -10, 0] }}
            transition={{ opacity: { delay: 1.2 + i * 0.15 }, scale: { delay: 1.2 + i * 0.15, type: 'spring' }, y: { duration: 4 + i, repeat: Infinity, ease: 'easeInOut' } }}
            className={`absolute ${chipPos[i]} hidden rounded-xl border border-white/20 bg-white/70 px-3 py-1.5 text-sm font-medium shadow-xl backdrop-blur-md sm:block dark:bg-zinc-900/70`}
          >
            <Sparkles size={12} className="mr-1 inline text-violet-500" />{c}
          </motion.span>
        ))}
      </motion.div>

      <a href="#about" aria-label="Scroll down" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 md:block">
        <div className="flex h-10 w-6 justify-center rounded-full border-2 border-zinc-400/60 pt-2"><span className="scroll-dot h-2 w-1 rounded-full bg-violet-500" /></div>
      </a>
    </section>
  );
}

function Marquee({ items }) {
  if (!items.length) return null;
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className="marquee-wrap -mx-6 overflow-hidden border-y border-zinc-200/70 py-5 dark:border-white/5">
      <div className="marquee-track flex w-max gap-10">
        {[...row, ...row].map((s, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-xl font-semibold whitespace-nowrap text-zinc-400 transition hover:text-violet-500 md:text-2xl dark:text-zinc-600">
            {s}<span className="text-violet-500/60">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Skills({ skills }) {
  const groups = Object.groupBy(skills, (s) => s.category || 'Other');
  return (
    // Masonry columns: each card keeps its natural height, no stretched empty boxes.
    <div className="gap-6 sm:columns-2 lg:columns-3">
      {Object.entries(groups).map(([cat, list], gi) => (
        <SpotlightCard key={cat} className="mb-6 break-inside-avoid" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: gi * 0.12 }}>
          <h3 className="mb-5 text-lg font-semibold"><span className="gradient-text">{cat}</span></h3>
          <ul className="space-y-4">
            {list.map((s, i) => (
              <li key={s._id}>
                <div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">{s.name}</span><span className="text-zinc-500">{s.level * 20}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/5">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
                    initial={{ width: 0 }} whileInView={{ width: `${s.level * 20}%` }} viewport={{ once: true }}
                    transition={{ duration: 1.1, delay: 0.2 + i * 0.08, ease: 'easeOut' }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </SpotlightCard>
      ))}
    </div>
  );
}

function Timeline({ items }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 50%'] });
  const line = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return (
    <div ref={ref} className="relative pl-10">
      <div className="absolute left-[7px] top-0 h-full w-0.5 bg-zinc-200 dark:bg-white/10" />
      <motion.div style={{ scaleY: line }} className="absolute left-[7px] top-0 h-full w-0.5 origin-top bg-gradient-to-b from-indigo-500 via-violet-500 to-fuchsia-500" />
      <ol className="space-y-8">
        {items.map((e, i) => (
          <motion.li key={e._id} className="relative" initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay: i * 0.05 }}>
            <span className="absolute -left-10 top-6 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 shadow-[0_0_16px] shadow-violet-500/70" />
            <SpotlightCard>
              <p className="font-mono text-xs tracking-wide text-violet-500">{fmtDate(e.startDate)} — {fmtDate(e.endDate)}{e.location && ` · ${e.location}`}</p>
              <h3 className="mt-2 text-xl font-semibold">{e.role} <span className="text-zinc-400">@</span> <span className="gradient-text">{e.company}</span></h3>
              <Markdown className="mt-3 text-sm">{e.description}</Markdown>
            </SpotlightCard>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

const certificateIcons = {
  education: GraduationCap,
  internship: Briefcase,
  course: BookOpen,
};

function Certifications({ items }) {
  const groups = items.reduce((result, item) => {
    const category = item.category?.trim() || 'Other';
    if (!result[category]) result[category] = [];
    result[category].push(item);
    return result;
  }, {});

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {Object.entries(groups).map(([category, group]) => {
        const Icon = certificateIcons[category.toLowerCase()] || Award;
        return (
          <div key={category}>
            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <Icon size={20} className="text-violet-500" />{category[0].toUpperCase() + category.slice(1)}
            </h3>
            <div className="space-y-4">
              {group.map((item) => (
                <SpotlightCard key={item._id} className="!p-5">
                  <h4 className="font-semibold">{item.title}</h4>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{item.issuer}</p>
                  {item.issueDate && <p className="mt-2 font-mono text-xs text-violet-500">{fmtDate(item.issueDate)}</p>}
                  {item.description && <Markdown className="mt-3 text-sm">{item.description}</Markdown>}
                  {item.fileUrl && (
                    <a href={assetUrl(item.fileUrl)} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm text-violet-500 hover:text-fuchsia-500">
                      Open certificate file <ExternalLink size={14} />
                    </a>
                  )}
                  {item.credentialUrl && (
                    <a href={item.credentialUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm text-violet-500 hover:text-fuchsia-500">
                      Verify credential <ExternalLink size={14} />
                    </a>
                  )}
                </SpotlightCard>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Contact({ profile }) {
  const [form, setForm] = useState({ name: '', email: '', body: '' });
  const [status, setStatus] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await api('/messages', { method: 'POST', body: form });
      setStatus('sent');
      setForm({ name: '', email: '', body: '' });
    } catch (err) {
      setStatus(err.status === 429 ? 'Too many messages — try again later.' : err.message);
    }
  };
  const info = [[Mail, profile.email, `mailto:${profile.email}`], [Phone, profile.phone, `tel:${profile.phone}`], [MapPin, profile.location]];
  return (
    <div className="grid gap-8 md:grid-cols-5">
      <div className="space-y-4 md:col-span-2">
        <p className="text-lg text-zinc-500 dark:text-zinc-400">Have a project in mind or just want to say hi? My inbox is always open — I'll get back to you soon.</p>
        {info.filter(([, v]) => v).map(([Icon, v, href]) => (
          <motion.a whileHover={{ x: 6 }} key={v} href={href} className="flex items-center gap-3 transition hover:text-violet-500">
            <span className="rounded-xl border border-violet-500/20 bg-violet-500/10 p-3 text-violet-500"><Icon size={18} /></span>{v}
          </motion.a>
        ))}
      </div>
      <SpotlightCard className="md:col-span-3">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required className="input !py-3" placeholder="Your name" value={form.name} onChange={set('name')} />
            <input required type="email" className="input !py-3" placeholder="Your email" value={form.email} onChange={set('email')} />
          </div>
          <textarea required rows={5} className="input" placeholder="Your message" value={form.body} onChange={set('body')} />
          <button disabled={status === 'sending'} className="btn-primary w-full justify-center !py-3">
            {status === 'sent' ? <><Check size={16} />Message sent — thank you!</> : status === 'sending' ? 'Sending…' : <><Send size={16} />Send Message</>}
          </button>
          {status && !['sending', 'sent'].includes(status) && <p className="text-sm text-red-500">{status}</p>}
        </form>
      </SpotlightCard>
    </div>
  );
}

export default function Home() {
  const profile = useOutletContext();
  const skills = useApi('/skills').data;
  const experience = useApi('/experience').data;
  const certificates = useApi('/certificates').data;
  const projects = useApi('/projects').data;
  const blogs = useApi('/blogs').data;
  if (!profile) {
    return <div className="flex min-h-[70vh] items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" /></div>;
  }

  return (
    <>
      <Hero profile={profile} skills={skills || []} />
      <Marquee items={(skills || []).map((s) => s.name)} />
      {profile.bio && (
        <Section id="about" eyebrow="01 · About" title="About Me">
          <SpotlightCard className="!p-8"><Markdown className="prose-lg">{profile.bio}</Markdown></SpotlightCard>
        </Section>
      )}
      {skills?.length > 0 && <Section id="skills" eyebrow="02 · Skills" title="My Toolbox" subtitle="Technologies I use to bring ideas to life"><Skills skills={skills} /></Section>}
      {experience?.length > 0 && <Section id="experience" eyebrow="03 · Experience" title="Where I've Worked"><Timeline items={experience} /></Section>}
      {certificates?.length > 0 && <Section id="certificates" eyebrow="04 · Education & Certificates" title="Learning & Credentials"><Certifications items={certificates} /></Section>}
      {projects?.length > 0 && (
        <Section id="projects" eyebrow="05 · Projects" title="Things I've Built" subtitle="Hover a card — click Explain for the full story">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p, i) => <ProjectCard key={p._id} p={p} index={i} />)}</div>
        </Section>
      )}
      {blogs?.length > 0 && (
        <Section id="blog" eyebrow="06 · Writing" title="Latest Posts">
          <div className="grid gap-6 md:grid-cols-3">
            {blogs.slice(0, 3).map((b, i) => (
              <SpotlightCard key={b._id} className="group" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Link to={`/blog/${b.slug}`} className="block">
                  <p className="font-mono text-xs text-violet-500">{fmtDate(b.publishedAt, { dateStyle: 'medium' })}</p>
                  <h3 className="mt-2 text-lg font-semibold transition group-hover:text-violet-500">{b.title}</h3>
                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{b.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm text-violet-500">Read more <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
                </Link>
              </SpotlightCard>
            ))}
          </div>
          <Link to="/blog" className="btn-ghost mt-8">All posts <ArrowRight size={14} /></Link>
        </Section>
      )}
      <Section id="contact" eyebrow="07 · Contact" title="Let's Work Together"><Contact profile={profile} /></Section>
    </>
  );
}
