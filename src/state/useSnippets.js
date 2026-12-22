import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { clearSnippets, loadSnippets, saveSnippets } from '../lib/storage.js';
import { createSnippet, initialState, snippetsReducer } from './snippets.js';

/**
 * Holds the snippets, runs their requests and saves them in the browser.
 * @param {() => void} onLoggedOut Called when the session has ended
 */
export function useSnippets(onLoggedOut) {
  const [state, dispatch] = useReducer(snippetsReducer, null, () => initialState(loadSnippets()));
  const [canSave, setCanSave] = useState(true);
  const requests = useRef(new Map());

  useEffect(() => {
    // Typing changes the state on every key, so wait for a short pause.
    const timer = setTimeout(() => setCanSave(saveSnippets(state.snippets)), 300);
    const saveNow = () => saveSnippets(state.snippets);
    window.addEventListener('pagehide', saveNow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', saveNow);
    };
  }, [state.snippets]);

  const run = useCallback(
    async (task, snippet, confirmed = []) => {
      const { id, language, code } = snippet;
      const requestId = crypto.randomUUID();
      const controller = new AbortController();
      requests.current.set(requestId, { id, controller });
      dispatch({ type: 'started', id, task, requestId, confirmed });
      const settle = (type, extra) => dispatch({ type, id, task, requestId, ...extra });
      try {
        const data = await api[task]({ language, code, confirmed }, controller.signal);
        settle('finished', { data });
      } catch (error) {
        if (error.name === 'AbortError' || error.code === 'NOT_LOGGED_IN') {
          settle('cancelled');
        } else {
          settle('failed', {
            error: { code: error.code, message: error.message, ...error.details },
          });
        }
        if (error.code === 'NOT_LOGGED_IN') onLoggedOut();
      } finally {
        requests.current.delete(requestId);
      }
    },
    [onLoggedOut],
  );

  const cancel = useCallback((matches) => {
    for (const request of requests.current.values()) {
      if (matches(request)) request.controller.abort();
    }
  }, []);

  const add = useCallback(
    (values) => dispatch({ type: 'added', snippet: createSnippet(values) }),
    [],
  );
  const select = useCallback((id) => dispatch({ type: 'selected', id }), []);
  const edit = useCallback((id, change) => dispatch({ type: 'edited', id, change }), []);
  const remove = useCallback(
    (id) => {
      cancel((request) => request.id === id);
      dispatch({ type: 'removed', id });
    },
    [cancel],
  );
  const reset = useCallback(() => {
    cancel(() => true);
    dispatch({ type: 'reset' });
    clearSnippets();
  }, [cancel]);

  const active = state.snippets.find((item) => item.id === state.activeId);
  return { snippets: state.snippets, active, canSave, add, select, edit, remove, reset, run };
}
