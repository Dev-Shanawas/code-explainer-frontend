/** Serves the page locally. A change to a source file rebuilds and refreshes it. */
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { build, context } from 'esbuild';
import { readApiUrl } from './api-url.js';
import { bundleOptions, prepareOutput } from './bundle.js';

const PORT = 5173;
const LOCAL_API = 'http://127.0.0.1:3000';

const apiUrl = readApiUrl({ API_URL: process.env.API_URL || LOCAL_API });
prepareOutput(apiUrl);
addLiveReload();
const { page, worker } = bundleOptions({ apiUrl, minify: false });
await build(worker);
const pageContext = await context(page);
await pageContext.watch();
await pageContext.serve({ servedir: 'dist', host: '127.0.0.1', port: PORT });
process.stdout.write(`Page: http://127.0.0.1:${PORT}\nBackend: ${apiUrl}\nPress Ctrl+C to stop.\n`);

// Frees the port before nodemon starts this script again.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await pageContext.dispose();
    process.exit();
  });
}

/** Adds the refresh script to the local copy of the page. "npm run build" leaves it out. */
function addLiveReload() {
  copyFileSync('scripts/live-reload.js', 'dist/live-reload.js');
  const html = readFileSync('dist/index.html', 'utf8');
  const tag = '<script type="module" src="/live-reload.js"></script>';
  writeFileSync('dist/index.html', html.replace('</head>', `${tag}</head>`));
}
