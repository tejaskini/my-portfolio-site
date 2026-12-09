import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api, useApi } from '../api.js';
import Field from './Field.jsx';

const show = (v) => (Array.isArray(v) ? v.join(', ') : typeof v === 'boolean' ? (v ? '✓' : '—') : /^\d{4}-\d\d-\d\dT/.test(v) ? v.slice(0, 10) : v);

export default function CollectionEditor({ name, title, fields }) {
  const { data: items, error, reload } = useApi(`/${name}`);
  const [editing, setEditing] = useState(null); // null = list view, {} = new, doc = edit
  const [msg, setMsg] = useState('');

  const save = async (e) => {
    e.preventDefault();
    const { _id, __v, createdAt, updatedAt, ...body } = editing;
    try {
      await api(_id ? `/${name}/${_id}` : `/${name}`, { method: _id ? 'PUT' : 'POST', body });
      setEditing(null); setMsg('Saved'); reload();
    } catch (x) { setMsg(x.message); }
  };
  const remove = async (item) => {
    if (!confirm(`Delete "${item[fields[0].name]}"?`)) return;
    await api(`/${name}/${item._id}`, { method: 'DELETE' });
    reload();
  };

  if (editing) {
    return (
      <form onSubmit={save} className="space-y-5">
        <h1 className="text-2xl font-bold">{editing._id ? 'Edit' : 'New'} — {title}</h1>
        {fields.map((f) => <Field key={f.name} field={f} value={editing[f.name]} onChange={(v) => setEditing({ ...editing, [f.name]: v })} />)}
        {msg && <p className="text-sm text-red-500">{msg}</p>}
        <div className="flex gap-2">
          <button className="btn-primary">Save</button>
          <button type="button" className="btn-ghost" onClick={() => { setEditing(null); setMsg(''); }}>Cancel</button>
        </div>
      </form>
    );
  }

  const cols = fields.filter((f) => f.list);
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
        <button className="btn-primary" onClick={() => { setEditing({}); setMsg(''); }}><Plus size={16} />Add</button>
      </div>
      {msg === 'Saved' && <p className="mb-4 text-sm text-green-500">Saved ✓</p>}
      {error && <p className="text-red-500">{error.message}</p>}
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
            <tr>{cols.map((c) => <th key={c.name} className="p-3 font-medium">{c.label}</th>)}<th /></tr>
          </thead>
          <tbody>
            {items?.map((it) => (
              <tr key={it._id} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/50">
                {cols.map((c) => <td key={c.name} className="p-3">{show(it[c.name])}</td>)}
                <td className="whitespace-nowrap p-3 text-right">
                  <button aria-label="Edit" className="rounded-lg p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => { setEditing(it); setMsg(''); }}><Pencil size={15} /></button>
                  <button aria-label="Delete" className="rounded-lg p-2 text-red-500 hover:bg-red-500/10" onClick={() => remove(it)}><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
            {items?.length === 0 && <tr><td colSpan={cols.length + 1} className="p-6 text-center text-zinc-500">Nothing yet — click Add.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
