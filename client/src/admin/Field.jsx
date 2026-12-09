import { useState } from 'react';
import { Upload } from 'lucide-react';
import { assetUrl, uploadFile } from '../api.js';
import Markdown from '../components/Markdown.jsx';

// Keeps the raw text so commas/spaces survive typing; parent gets the parsed array.
function TagsInput({ value, onChange }) {
  const [text, setText] = useState((value ?? []).join(', '));
  const tags = text.split(',').map((t) => t.trim()).filter(Boolean);
  return (
    <>
      <input className="input" value={text} placeholder="React, Node.js, MongoDB"
        onChange={(e) => { setText(e.target.value); onChange(e.target.value.split(',').map((t) => t.trim()).filter(Boolean)); }} />
      {tags.length > 0 && (
        <span className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((t, i) => <span key={i} className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-600 dark:text-indigo-300">{t}</span>)}
        </span>
      )}
    </>
  );
}

// One input for every field type used in the admin forms.
export default function Field({ field, value, onChange }) {
  const { name, label = name, type = 'text', required, accept } = field;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  let input;
  switch (type) {
    case 'textarea':
      input = <textarea rows={3} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'markdown':
      input = (
        <div className="grid gap-3 lg:grid-cols-2">
          <textarea rows={14} className="input font-mono" value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="Markdown supported: ## headings, **bold**, - lists, ```code```" />
          <div className="max-h-96 overflow-auto rounded-xl border border-dashed border-zinc-300 p-4 dark:border-zinc-700"><Markdown>{value || '*Preview*'}</Markdown></div>
        </div>
      );
      break;
    case 'checkbox':
      return (
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" className="h-4 w-4 accent-indigo-500" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{label}
        </label>
      );
    case 'select':
      input = (
        <select className="input" value={value ?? field.options[0].value} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
      break;
    case 'tags':
      input = <TagsInput value={value} onChange={onChange} />;
      break;
    case 'date':
      input = <input type="date" className="input" required={required} value={value ? String(value).slice(0, 10) : ''} onChange={(e) => onChange(e.target.value || null)} />;
      break;
    case 'number':
      input = <input type="number" className="input" min={field.min} max={field.max} value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />;
      break;
    case 'file': {
      const upload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setBusy(true); setErr('');
        try { onChange(await uploadFile(file)); } catch (x) { setErr(x.message); } finally { setBusy(false); e.target.value = ''; }
      };
      const isImg = value && !value.endsWith('.pdf');
      input = (
        <div className="flex items-center gap-3">
          {isImg && <img src={assetUrl(value)} alt="" className="h-14 w-14 rounded-lg object-cover" />}
          <input className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="URL or upload →" />
          <label className="btn-ghost shrink-0 cursor-pointer">
            <Upload size={14} />{busy ? 'Uploading…' : 'Upload'}
            <input type="file" hidden accept={accept || 'image/*'} onChange={upload} />
          </label>
        </div>
      );
      break;
    }
    default:
      input = <input type={type} className="input" required={required} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}{required && <span className="text-red-500"> *</span>}</span>
      {input}
      {err && <span className="mt-1 block text-xs text-red-500">{err}</span>}
    </label>
  );
}
