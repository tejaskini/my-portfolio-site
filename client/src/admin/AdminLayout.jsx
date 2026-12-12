import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { Award, Briefcase, FileText, FolderGit2, Inbox, LogOut, User, Wrench } from 'lucide-react';
import { api, useApi } from '../api.js';

const items = [
  ['', 'Profile', User], ['projects', 'Projects', FolderGit2], ['experience', 'Experience', Briefcase],
  ['skills', 'Skills', Wrench], ['certificates', 'Certificates', Award], ['blogs', 'Blog', FileText], ['messages', 'Messages', Inbox],
];

export default function AdminLayout() {
  const [auth, setAuth] = useState(null);
  const nav = useNavigate();
  useEffect(() => { api('/auth/me').then(() => setAuth(true), () => setAuth(false)); }, []);
  const { data: msgs, reload: reloadUnread } = useApi(auth ? '/messages' : null);
  const unread = msgs?.filter((m) => !m.read).length || 0;
  if (auth === null) return null;
  if (!auth) return <Navigate to="/admin/login" replace />;

  const logout = async () => { await api('/auth/logout', { method: 'POST' }); nav('/admin/login', { replace: true }); };
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b border-zinc-200 p-4 md:w-60 md:border-b-0 md:border-r dark:border-zinc-800">
        <Link to="/" className="mb-6 block px-3 text-lg font-bold"><span className="gradient-text">Admin</span> <span className="text-xs font-normal text-zinc-500">view site ↗</span></Link>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {items.map(([to, label, Icon]) => (
            <NavLink key={to} to={`/admin/${to}`} end
              className={({ isActive }) => `flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm ${isActive ? 'bg-indigo-500/10 text-indigo-500' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}>
              <Icon size={16} />{label}
              {to === 'messages' && unread > 0 && <span className="ml-auto rounded-full bg-indigo-500 px-2 text-xs font-semibold text-white">{unread}</span>}
            </NavLink>
          ))}
          <button onClick={logout} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"><LogOut size={16} />Logout</button>
        </nav>
      </aside>
      <main className="flex-1 p-6 md:p-10"><div className="mx-auto max-w-5xl"><Outlet context={{ reloadUnread }} /></div></main>
    </div>
  );
}
