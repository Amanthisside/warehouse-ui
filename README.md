# Warehouse UI

React + TypeScript frontend for the warehouse management system (5x5 grid, load and unload pallets, shuttle status, auditor dashboard, user admin).

- UI repo: https://github.com/Amanthisside/warehouse-ui
- API repo: https://github.com/Amanthisside/warehouse-api
- API setup instructions (submitted version): https://github.com/Amanthisside/warehouse-api/blob/985ccb8699a935a526e777a0da82177b72241e2c/README.md
- Hosted UI: https://warehouse-ui-five.vercel.app (free Vercel URL, works on its own)
- Same UI on a custom domain: https://warehouse.amanaswani.tech. I already owned this domain, so it cost nothing extra and nothing depends on it.
- Hosted API: https://warehouse-api-wsnj.onrender.com (Swagger at `/api/docs/`)
- Documents: [DESIGN.md](DESIGN.md), [AI_USAGE.md](AI_USAGE.md)
- Demo usernames: `demo_admin`, `demo_auditor`, `demo_technician`. Hosted passwords are in the submission form.

Runtimes: Node.js 24 (developed on 24.18), Python 3.12 for the API.

## Run locally
```bash
npm install
cp .env.example .env     # set VITE_API_BASE_URL, default http://127.0.0.1:8000
npm start                # http://127.0.0.1:5173
```
Start the API first (see its README) and run its `seed_demo` command to create the three demo accounts.

## Tests
Playwright, Chromium only.
```bash
npx playwright install chromium
npm test
```
Environment variables:

| Variable | Meaning |
| --- | --- |
| `UI_BASE_URL` (or `BASE_URL`) | UI address, default `http://127.0.0.1:5173` |
| `API_BASE_URL` | API address, default `http://127.0.0.1:8000` |
| `EVAL_ADMIN_USERNAME` / `EVAL_ADMIN_PASSWORD` | admin account |
| `EVAL_AUDITOR_USERNAME` / `EVAL_AUDITOR_PASSWORD` | auditor account |
| `EVAL_TECHNICIAN_USERNAME` / `EVAL_TECHNICIAN_PASSWORD` | technician account |

The tests create `PW-` pallets and `pw_` users, and unload their pallets afterwards. Removed users stay in the list as deactivated.

Reports are written as JSON to `PLAYWRIGHT_JSON_OUTPUT_FILE` (default `test-results/report.json`). The suite expects the API and UI to be running and does not start servers.

**Results:** 20 Playwright tests, 20 passed, 0 failed, 0 skipped (Chromium, about 2.5 minutes) against a local API on a fresh SQLite database seeded with `seed_demo`. The API repo also has its own 72 Django tests (`python manage.py test`), all passing.

## Known limitations
- The hosted API runs on a free tier, so the first request after idle can take about a minute.
- Live updates use polling (3 to 15 seconds), not websockets.
- Removed users are deactivated, not deleted, so test users remain in the list.
- Chromium only.
