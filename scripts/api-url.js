const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

/**
 * Returns the backend address to build into the page. A bad value stops the
 * build, because the deployed page would otherwise fail for every visitor.
 */
export function readApiUrl({ API_URL: value = '' }) {
  const url = value.trim();

  if (url === '') {
    throw new Error("Set API_URL to the backend's address, in .env or your host's build settings.");
  }
  if (!URL.canParse(url) || new URL(url).origin !== url) {
    throw new Error(
      `API_URL must look like https://api.example.com, with no path or slash at the end. It is "${url}".`,
    );
  }
  const { protocol, hostname } = new URL(url);
  if (protocol !== 'https:' && !LOCAL_HOSTS.includes(hostname)) {
    throw new Error('API_URL must start with https://, or the password would be sent unprotected.');
  }
  return url;
}
