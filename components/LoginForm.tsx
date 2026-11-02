'use client';

import { useState } from 'react';

export default function LoginForm() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // The dashboard reads and removes this flag once, then starts the
      // celebration animation. It will not replay on normal page refreshes.
      window.sessionStorage.setItem('razorpay_login_celebration', '1');
      window.location.href = '/';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl"
    >
      <div className="text-sm font-semibold text-blue-700">
        RAZORPAY OPERATIONS
      </div>

      <h1 className="mt-2 text-2xl font-bold">Admin sign in</h1>

      <p className="mt-2 text-sm text-slate-500">
        Sign in to monitor payments and WhatsApp notifications.
      </p>

      <label htmlFor="username" className="mt-6 block text-sm font-medium">
        Username
      </label>
      <input
        id="username"
        name="username"
        className="mt-1 w-full rounded-lg border p-3 outline-blue-500"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        autoComplete="username"
        required
      />

      <label htmlFor="password" className="mt-4 block text-sm font-medium">
        Password
      </label>
      <input
        id="password"
        name="password"
        className="mt-1 w-full rounded-lg border p-3 outline-blue-500"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        required
      />

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-6 w-full rounded-lg bg-slate-900 p-3 font-semibold text-white disabled:opacity-50"
      >
        {busy ? 'Signing in…' : 'Sign in'}
      </button>

      <p className="mt-5 text-xs text-slate-400">
        Administrator access only.
      </p>
    </form>
  );
}
