import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUTPUT = 'dist';

/** Settings for esbuild, which converts the JSX and bundles the page. */
export function bundleOptions({ apiUrl, minify }) {
  const shared = { bundle: true, minify, outdir: OUTPUT, target: 'es2022', logLevel: 'warning' };
  return {
    page: {
      ...shared,
      entryPoints: { app: 'src/main.jsx' },
      format: 'esm',
      splitting: true,
      jsx: 'automatic',
      loader: { '.ttf': 'file' },
      // Copied from public/ and not bundled.
      external: ['/fonts/*'],
      define: { 'process.env.NODE_ENV': '"production"', __API_URL__: JSON.stringify(apiUrl) },
    },
    // The editor compares and scans text in a background worker.
    worker: {
      ...shared,
      entryPoints: { 'editor.worker': 'monaco-editor/editor/editor.worker.js' },
    },
  };
}

/** Empties the output folder and writes the files that need no conversion. */
export function prepareOutput(apiUrl) {
  process.chdir(fileURLToPath(new URL('..', import.meta.url)));
  rmSync(OUTPUT, { recursive: true, force: true });
  cpSync('public', OUTPUT, { recursive: true });
  const page = readFileSync('public/index.html', 'utf8');
  writeFileSync(`${OUTPUT}/index.html`, page.replace('__CONTENT_POLICY__', contentPolicy(apiUrl)));
}

/** Limits what the page may load or contact, even if an attacker adds HTML. */
function contentPolicy(apiUrl) {
  return [
    "default-src 'self'",
    `connect-src 'self' ${apiUrl}`,
    // The Monaco editor positions its text with inline styles.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ');
}
