/** Builds the page into dist/, ready for any static host. */
import { build } from 'esbuild';
import { readApiUrl } from './api-url.js';
import { bundleOptions, prepareOutput } from './bundle.js';

const apiUrl = readApiUrl(process.env);
prepareOutput(apiUrl);
const { page, worker } = bundleOptions({ apiUrl, minify: true });
await Promise.all([build(page), build(worker)]);
process.stdout.write(`Built dist/ for the backend at ${apiUrl}.\n`);
