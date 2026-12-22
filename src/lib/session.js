const KEY = 'code-explainer.token';

// Kept here too, so login works when the browser blocks storage.
let current = null;

/** Returns the login token. It survives a reload but not closing the tab. */
export function getToken() {
  try {
    return sessionStorage.getItem(KEY) ?? current;
  } catch {
    return current;
  }
}

export function setToken(token) {
  current = token;
  try {
    if (token === null) sessionStorage.removeItem(KEY);
    else sessionStorage.setItem(KEY, token);
  } catch {
    // Storage is blocked, so the token lasts until the page is reloaded.
  }
}
