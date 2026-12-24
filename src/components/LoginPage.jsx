import { useState } from 'react';
import { api } from '../lib/api.js';
import { Brand } from './Brand.jsx';

const DEMO_LINES = [
  ['def unique(items):'],
  ['    seen = []'],
  ['    for item in items:', true],
  ['        if item not in seen:', true],
  ['            seen.append(item)', true],
  ['    return seen'],
];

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
      <Demo />
      <form className="login-form" onSubmit={submit}>
        <Brand />
        <p>Paste Python or JavaScript and read what it does in plain English.</p>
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

/** Shows what the app does before the user logs in. */
function Demo() {
  return (
    <figure className="login-demo">
      <h2>Every sentence points to its lines</h2>
      <pre className="demo-code">
        {DEMO_LINES.map(([text, isMarked]) => (
          <span key={text} className={isMarked ? 'marked' : ''}>
            {text}
          </span>
        ))}
      </pre>
      <figcaption className="demo-note">
        Adds each item only if it isn&apos;t in the list yet, so duplicates are dropped.{' '}
        <mark>Lines 3–5</mark>
      </figcaption>
    </figure>
  );
}
