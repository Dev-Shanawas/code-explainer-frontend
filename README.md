# Code Explainer frontend

The React page for Code Explainer. It builds to static files and talks to the backend over HTTPS. The API, architecture and technical decisions are in [code-explainer-backend](https://github.com/Dev-Shanawas/code-explainer-backend).

## Run it locally

You need [Node.js](https://nodejs.org) 22.9 or newer. Start the [backend](https://github.com/Dev-Shanawas/code-explainer-backend#run-it-locally) first, then run:

```sh
npm install
npm run dev       # http://127.0.0.1:5173, refreshes when you save a file
```

To use a backend at another address, copy `.env.example` to `.env` and change `API_URL`.

## Deploy it

Use any static host.

| Setting on the host | Value                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------- |
| Build command       | `npm ci && npm run build`                                                             |
| Output directory    | `dist`                                                                                |
| `API_URL`           | The backend's address, such as `https://my-api.example.com`, with no slash at the end |

`API_URL` is built into the page, so build again after changing it. The backend must list this page's address in `FRONTEND_ORIGIN`. It is public, so never put a secret in this app's settings.

`public/_headers` stops other sites from framing the page on hosts that read that file, such as Netlify and Cloudflare Pages. On other hosts, add the same headers in their settings.

## Checks

Measured on 23 December 2026 with Node.js 22.24 on Linux:

| Check            | Result                                                |
| ---------------- | ----------------------------------------------------- |
| Tests            | 30 passed, 0 failed                                   |
| Coverage         | 88.2% of lines, 89.5% of branches, 92.5% of functions |
| ESLint           | No problems                                           |
| Dependency audit | 0 known vulnerabilities (`npm audit`)                 |

The tests replace the Monaco editor and diff view with plain stand-ins, so coverage leaves those files out. `npm run coverage` prints the figures for each file.

`npm test`, `npm run lint` and `npm run format:check`.
