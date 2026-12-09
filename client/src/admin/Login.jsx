import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try { await api('/auth/login', { method: 'POST', body: form }); nav('/admin'); } catch (x) { setErr(x.message); }
  };
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold"><span className="gradient-text">Admin</span> login</h1>
        <input required type="email" autoComplete="username" className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input required type="password" autoComplete="current-password" className="input" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {err && <p className="text-sm text-red-500">{err}</p>}
        <button className="btn-primary w-full justify-center">Sign in</button>
      </form>
    </div>
  );
}
