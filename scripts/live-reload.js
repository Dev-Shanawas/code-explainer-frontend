/** Runs in the page during local development only. */
const events = new EventSource('/esbuild');
let wasConnected = false;

events.addEventListener('change', () => location.reload());
// A second connection means that the local server restarted.
events.addEventListener('open', () => {
  if (wasConnected) location.reload();
  wasConnected = true;
});
