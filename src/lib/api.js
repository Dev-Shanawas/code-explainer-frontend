import { getToken, setToken } from './session.js';

// The build replaces this with the backend's address.
const API_URL = __API_URL__;

/** A failed request, with the server's explanation when there is one. */
export class ApiError extends Error {
  constructor({ code, message, ...details }) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }
}

async function send(method, path, { body, signal } = {}) {
  const token = getToken();
  let response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      signal,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError({
      code: 'OFFLINE',
      message: "Can't reach the server. It may be starting up, so wait a moment and try again.",
    });
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (response.ok && data !== null) return data;
  throw new ApiError(
    data?.error ?? { code: 'UNKNOWN', message: 'The server sent an unexpected answer. Try again.' },
  );
}

export const api = {
  getSession: () => send('GET', '/session'),
  async login(credentials) {
    const { token, ...session } = await send('POST', '/login', { body: credentials });
    setToken(token);
    return session;
  },
  /** Forgets the token even if the server can't be reached. */
  async logout() {
    try {
      await send('POST', '/logout');
    } finally {
      setToken(null);
    }
  },
  getExamples: () => send('GET', '/examples'),
  explain: (snippet, signal) => send('POST', '/explain', { body: snippet, signal }),
  optimize: (snippet, signal) => send('POST', '/optimize', { body: snippet, signal }),
};
