/** Converts the JSX in the tests, then runs them with Node's test runner. */
import { spawnSync } from 'node:child_process';
import { globSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));
process.chdir(root);
rmSync('.test-build', { recursive: true, force: true });

await build({
  entryPoints: globSync('test/*.test.{js,jsx}'),
  outdir: '.test-build',
  bundle: true,
  format: 'esm',
  platform: 'node',
  packages: 'external',
  jsx: 'automatic',
  sourcemap: 'inline',
  define: { __API_URL__: '"https://api.example.com"' },
  // The real editor needs a browser, so tests use a plain text box.
  alias: {
    '#code-editor': `${root}/test/helpers/FakeCodeEditor.jsx`,
    '#code-diff': `${root}/test/helpers/FakeCodeDiff.jsx`,
  },
});
const coverage = process.argv.includes('--coverage')
  ? [
      '--experimental-test-coverage',
      '--test-coverage-exclude=node_modules/**',
      '--test-coverage-exclude=test/**',
    ]
  : [];
const { status } = spawnSync(
  process.execPath,
  [
    '--enable-source-maps',
    '--import',
    './test/helpers/dom.js',
    ...coverage,
    '--test',
    '.test-build/*.test.js',
  ],
  { stdio: 'inherit' },
);
rmSync('.test-build', { recursive: true, force: true });
process.exit(status ?? 1);
