import { useState } from 'react';
import { api } from '../lib/api.js';

export function LoginPage({ notice, onLogin }) {
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsSending(true);
    setError('');
    try {
      onLogin(await api.login({ username: form.get('username'), password: form.get('password') }));
    } catch (failure) {
      setError(failure.message);
      setIsSending(false);
    }
  };

  return (
    <main className="login">
      <form className="login-card" onSubmit={submit}>
        <h1>Code Explainer</h1>
        <p className="muted">Paste Python or JavaScript and read what it does in plain English.</p>
        {notice && <p className="notice">{notice}</p>}
        <label>
          Username
          <input name="username" autoComplete="username" required maxLength={100} autoFocus />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={200}
          />
        </label>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        <button className="button primary" disabled={isSending}>
          {isSending ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </main>
  );
}
