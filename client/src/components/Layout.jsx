import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useApi } from '../api.js';

const links = [
  ['About', '/#about'], ['Skills', '/#skills'], ['Experience', '/#experience'], ['Certifications', '/#certificates'],
  ['Projects', '/#projects'], ['Blog', '/blog'], ['Contact', '/#contact'],
];

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    document.documentElement.classList.toggle('dark', !dark);
    localStorage.theme = dark ? 'light' : 'dark';
    setDark(!dark);
  };
  return (
    <motion.button whileTap={{ rotate: 180, scale: 0.8 }} onClick={toggle} aria-label="Toggle theme" className="rounded-full p-2 transition hover:bg-zinc-200/60 dark:hover:bg-white/10">
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </motion.button>
  );
}

// Fixed animated backdrop: aurora blobs, faint grid, and a glow that follows the cursor.
function Backdrop() {
  useEffect(() => {
    const move = (e) => {
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="aurora-blob -left-40 -top-40 h-[34rem] w-[34rem] bg-indigo-500/30 dark:bg-indigo-600/30" />
      <div className="aurora-blob -right-40 top-20 h-[30rem] w-[30rem] bg-fuchsia-500/20 dark:bg-fuchsia-600/25" style={{ animationDelay: '-7s' }} />
      <div className="aurora-blob bottom-0 left-1/3 h-[28rem] w-[28rem] bg-cyan-400/15 dark:bg-cyan-500/15" style={{ animationDelay: '-13s' }} />
      <div className="grid-bg absolute inset-0" />
      <div className="absolute inset-0 hidden [@media(pointer:fine)]:block" style={{ background: 'radial-gradient(500px circle at var(--mx, -999px) var(--my, -999px), rgb(139 92 246 / 0.10), transparent 60%)' }} />
    </div>
  );
}

export default function Layout() {
  const { data: profile } = useApi('/profile');
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });

  const nav = links.map(([label, href]) => (
    <a key={href} href={href} onClick={() => setOpen(false)} className="group relative py-1 text-sm text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
      {label}
      <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gradient-to-r from-indigo-500 to-fuchsia-500 transition duration-300 group-hover:scale-x-100" />
    </a>
  ));

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Backdrop />
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="sticky top-0 z-40 border-b border-zinc-200/60 bg-zinc-50/60 backdrop-blur-xl dark:border-white/5 dark:bg-[#05050a]/60"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-xl font-bold tracking-tight">
            <span className="gradient-text">{profile?.name?.split(' ')[0] || 'Portfolio'}</span><span className="text-violet-500">.</span>
          </Link>
          <nav className="hidden items-center gap-7 md:flex">{nav}<ThemeToggle /></nav>
          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggle />
            <button aria-label="Menu" onClick={() => setOpen(!open)} className="p-2">{open ? <X /> : <Menu />}</button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="flex flex-col gap-4 overflow-hidden border-t border-zinc-200 px-6 py-4 md:hidden dark:border-white/10"
            >
              {nav}
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
      <main className="mx-auto max-w-6xl px-6"><Outlet context={profile} /></main>
      <footer className="mt-24 border-t border-zinc-200 py-10 text-center text-sm text-zinc-500 dark:border-white/5">
        <p>Designed & built by <span className="gradient-text font-semibold">{profile?.name}</span> · © {new Date().getFullYear()}</p>
        <NavLink to="/admin" className="mt-2 inline-block text-xs opacity-30 hover:opacity-100">Admin</NavLink>
      </footer>
    </div>
  );
}
