const KEY = 'code-explainer.snippets.v1';

const isTask = (task) => task && typeof task === 'object' && typeof task.status === 'string';
const isSnippet = (item) =>
  item &&
  typeof item.id === 'string' &&
  typeof item.code === 'string' &&
  ['python', 'javascript'].includes(item.language) &&
  isTask(item.explain) &&
  isTask(item.optimize);

/** Returns the saved snippets, or null when there are none or they are damaged. */
export function loadSnippets() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) && saved.length > 0 && saved.every(isSnippet) ? saved : null;
  } catch {
    return null;
  }
}

/** Returns false when the browser refuses to save, for example when full. */
export function saveSnippets(snippets) {
  try {
    localStorage.setItem(KEY, JSON.stringify(snippets));
    return true;
  } catch {
    return false;
  }
}

export function clearSnippets() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage is unavailable, so there is nothing to clear.
  }
}
