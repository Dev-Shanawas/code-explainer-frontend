import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useSnippets } from '../state/useSnippets.js';
import { LoginPage } from './LoginPage.jsx';
import { Workspace } from './Workspace.jsx';

export function App() {
  const [session, setSession] = useState({ status: 'loading' });
  const [notice, setNotice] = useState('');

  const checkSession = useCallback(
    () =>
      api.getSession().then(
        (result) => setSession({ status: 'ready', ...result }),
        (error) => setSession({ status: 'error', message: error.message }),
      ),
    [],
  );

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const handleSessionEnded = useCallback(() => {
    setSession((current) => ({ ...current, username: null }));
    setNotice('Your session ended. Log in again to continue. Your snippets are still here.');
  }, []);

  const store = useSnippets(handleSessionEnded);

  if (session.status === 'loading') return <p className="page-message">Loading…</p>;
  if (session.status === 'error') {
    return (
      <div className="page-message" role="alert">
        <p>{session.message}</p>
        <button className="button" onClick={checkSession}>
          Try again
        </button>
      </div>
    );
  }
  if (!session.username) {
    return (
      <LoginPage
        notice={notice}
        onLogin={(result) => {
          setNotice('');
          setSession({ status: 'ready', ...result });
        }}
      />
    );
  }

  const logOut = async () => {
    // Log out on this device even if the server is down or the session is over.
    await api.logout().catch(() => {});
    store.reset();
    setSession({ ...session, username: null });
  };

  return <Workspace store={store} sampleMode={session.sampleMode} onLogOut={logOut} />;
}
