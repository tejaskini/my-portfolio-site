import { useOutletContext } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { api, fmtDate, useApi } from '../api.js';

export default function Messages() {
  const { data: msgs, reload } = useApi('/messages');
  const { reloadUnread } = useOutletContext();
  const act = async (m, method, body) => { await api(`/messages/${m._id}`, { method, body }); reload(); reloadUnread(); };
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Messages</h1>
      {msgs?.length === 0 && <p className="text-zinc-500">No messages yet.</p>}
      <div className="space-y-4">
        {msgs?.map((m) => (
          <div key={m._id} className={`card ${m.read ? 'opacity-60' : 'border-indigo-500/50'}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">{m.name} <a href={`mailto:${m.email}`} className="font-normal text-indigo-500">&lt;{m.email}&gt;</a></p>
                <p className="text-xs text-zinc-500">{fmtDate(m.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button className="btn-ghost !py-1 text-xs" onClick={() => act(m, 'PATCH', { read: !m.read })}>{m.read ? 'Mark unread' : 'Mark read'}</button>
                <button aria-label="Delete" className="rounded-lg p-2 text-red-500 hover:bg-red-500/10" onClick={() => confirm('Delete message?') && act(m, 'DELETE')}><Trash2 size={15} /></button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm">{m.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
