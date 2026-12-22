const idleTask = () => ({ status: 'idle' });

export function createSnippet({ language = 'python', code = '' } = {}) {
  return { id: crypto.randomUUID(), language, code, explain: idleTask(), optimize: idleTask() };
}

export function initialState(saved) {
  // A request that was running when the page closed will never finish.
  const settle = (task) => (task.status === 'loading' ? idleTask() : task);
  const snippets = saved?.map((item) => ({
    ...item,
    explain: settle(item.explain),
    optimize: settle(item.optimize),
  })) ?? [createSnippet()];
  return { snippets, activeId: snippets[0].id };
}

const updateSnippet = (state, id, change) => ({
  ...state,
  snippets: state.snippets.map((item) => (item.id === id ? { ...item, ...change(item) } : item)),
});

/** Applies a result only if it belongs to the latest request of its snippet. */
const settleTask = (state, { id, task, requestId }, outcome) =>
  updateSnippet(state, id, (item) =>
    item[task].requestId === requestId ? { [task]: { ...item[task], ...outcome } } : {},
  );

export function snippetsReducer(state, action) {
  switch (action.type) {
    case 'added':
      // Unused blank snippets would only clutter the list.
      return {
        snippets: [action.snippet, ...state.snippets.filter(({ code }) => code.trim() !== '')],
        activeId: action.snippet.id,
      };
    case 'selected':
      return { ...state, activeId: action.id };
    case 'edited':
      return updateSnippet(state, action.id, () => action.change);
    case 'removed': {
      const remaining = state.snippets.filter((item) => item.id !== action.id);
      const snippets = remaining.length > 0 ? remaining : [createSnippet()];
      const activeId = state.activeId === action.id ? snippets[0].id : state.activeId;
      return { snippets, activeId };
    }
    case 'started':
      return updateSnippet(state, action.id, ({ code, language }) => ({
        [action.task]: {
          status: 'loading',
          requestId: action.requestId,
          code,
          language,
          confirmed: action.confirmed,
        },
        ...(action.task === 'explain' ? { optimize: idleTask() } : {}),
      }));
    case 'finished':
      return settleTask(state, action, { status: 'done', data: action.data });
    case 'failed':
      return settleTask(state, action, { status: 'error', error: action.error });
    case 'cancelled':
      return settleTask(state, action, { status: 'idle' });
    case 'reset':
      return initialState();
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

/** True when the snippet changed after this task ran. */
export function isStale(snippet, task) {
  return snippet.code !== snippet[task].code || snippet.language !== snippet[task].language;
}
