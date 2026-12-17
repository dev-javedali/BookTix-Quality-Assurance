# B07 Frontend Results

## Candidate and environment

- DEV `main` SHA: `87fc866f6847d616be6fee404d96cef6b2275850`
- Node.js 24.20.0, npm 12.0.2, Windows 11 Pro x64.

## Execution and results

All commands ran from `frontend` using the committed `package-lock.json`.

| Command | Result | Actual |
|---|---|---|
| `npm ci` | PASS | Installed 29 packages; completed successfully; npm reported 0 audit vulnerabilities. |
| `npm run lint` | PASS | Oxlint completed with exit code 0. |
| `npm run build` | PASS | `tsc -b` and Vite production build completed with exit code 0. |
| `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` | PASS | Preview server started; `GET /` returned HTTP 200 with a non-empty HTML document. |

The built page is the Vite/React starter interface. The source and package configuration contain no backend API URL, HTTP client, or API calls. Consequently, frontend-to-backend API connectivity is not applicable to this candidate; no functionality was added to simulate it.

## Evidence

Build output identified Vite 8.4.4 and completed the production bundle. The frontend HTTP probe returned `200` with 458 response bytes; the response contained the HTML doctype. See [smoke-test-execution.md](./smoke-test-execution.md) for the corresponding test IDs.
