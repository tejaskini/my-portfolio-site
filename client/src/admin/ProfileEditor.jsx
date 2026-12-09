import { useEffect, useState } from 'react';
import { api, useApi } from '../api.js';
import Field from './Field.jsx';
import { AVAILABILITY } from '../availability.js';

const fields = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'headline', label: 'Headline: separate roles with | to animate them, e.g. Full-Stack Developer | Problem Solver' },
  { name: 'availability', label: 'Availability badge (shown in hero)', type: 'select', options: Object.entries(AVAILABILITY).map(([value, o]) => ({ value, label: o.label })) },
  { name: 'photoUrl', label: 'Profile photo', type: 'file' },
  { name: 'resumeUrl', label: 'Resume (PDF)', type: 'file', accept: 'application/pdf' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Phone' },
  { name: 'location', label: 'Location' },
  { name: 'bio', label: 'About me', type: 'markdown' },
];
const socials = ['github', 'linkedin', 'twitter', 'website'];

export default function ProfileEditor() {
  const { data } = useApi('/profile');
  const [p, setP] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { if (data) setP({ ...data, socials: data.socials || {} }); }, [data]);
  if (!p) return <p className="text-zinc-500">Loading…</p>;

  const save = async (e) => {
    e.preventDefault();
    const { _id, __v, createdAt, updatedAt, ...body } = p;
    try { await api('/profile', { method: 'PUT', body }); setMsg('Saved ✓'); } catch (x) { setMsg(x.message); }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <h1 className="text-2xl font-bold">Profile</h1>
      {fields.map((f) => <Field key={f.name} field={f} value={p[f.name]} onChange={(v) => setP({ ...p, [f.name]: v })} />)}
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold">Social links</legend>
        {socials.map((s) => (
          <Field key={s} field={{ name: s, label: s[0].toUpperCase() + s.slice(1), type: 'url' }} value={p.socials[s]}
            onChange={(v) => setP({ ...p, socials: { ...p.socials, [s]: v } })} />
        ))}
      </fieldset>
      <div className="flex items-center gap-3">
        <button className="btn-primary">Save profile</button>
        {msg && <span className="text-sm text-zinc-500">{msg}</span>}
      </div>
    </form>
  );
}
