# Design notes

## Stack
- **UI:** React 19, TypeScript, Vite, Ant Design 6, Tailwind CSS v4, framer-motion, GSAP (loader, counters, chart bars).
- **API:** Django 5.2 and Django REST Framework, hosted separately (`warehouse-api` repo). SQLite locally, Postgres (Supabase) in production.
- **Hosting:** UI on Vercel, API on Render.

## Grid and stock rules
- 5x5 grid, columns A to E, rows 1 to 5. **A1 is the transfer point and never holds stock.** The other 24 cells are storage.
- Loading builds the pallet at A1 and sends it to a free storage cell. Unloading returns it to A1, and it leaves stock.
- The database enforces the rules, not only the code: one stored pallet per location, and pallet number and barcode are unique among stored pallets. A number can be reused once its pallet is unloaded.
- Loads and unloads run inside a transaction with row locking, so two operators racing for one cell get one success and one 409.

## Roles
| Role | Can do |
| --- | --- |
| admin | everything, including user management |
| auditor | read-only map, shuttle, dashboard and history |
| technician | map, shuttle, load and unload |

Roles are enforced by the API (401 not signed in, 403 wrong role). The UI also hides what a role cannot use and redirects blocked pages to the map.

## Auth
Custom token authentication: tokens are stored hashed, expire after 12 hours, and each sign-in gets its own token, so signing out on one device leaves other sessions alone. Removing a user or resetting a password deletes all of their tokens.

## History without extra tables
The 7-day occupancy chart and the activity log are derived from each pallet's `loaded_at` and `unloaded_at`. There are no snapshot or movement tables, so the history cannot drift from the stock. Today's bar is live.

## Live updates
The map polls every 3 seconds, the dashboard every 5, users every 15 and the shuttle every 10. Polling was chosen over websockets to keep hosting simple on a free tier.

## UI decisions
- Harbor palette (petrol, sea, verdigris, terracotta, amber, kraft) with a light and a dark theme driven by CSS variables. The choice is saved and applied before first paint.
- The map has a 3D and a top view. Cells expose `data-testid` and `data-state` for tests.
- One file (`src/api/endpoints.ts`) holds every API URL.
- The API serves Swagger and Redoc at `/api/docs/` and `/api/redoc/`, with assets served locally.

## Tests
Two layers. The API has 72 Django tests (`python manage.py test`, in the API repo). The UI repo has 20 Playwright end-to-end tests, Chromium only, one worker. Tests sign in through the UI, set up and clean up data through the API, and use `PW-` pallets and `pw_` users so they are easy to spot.

## What the history chart means
Each bar is the number of occupied storage locations at the end of that day, rebuilt from pallet load and unload times: a pallet counts for a day if it was loaded by then and not yet unloaded. Free is capacity (24) minus occupied. The last bar is today and is live. The demo seed (`seed_demo`) creates 20 pallets with load and unload times spread over the last 7 days, so the chart is reproducible and consistent with the current stock.

## Assumptions and failure handling
- Pallet number, barcode and product are required, quantity is 1 to 1,000,000. Pallet numbers are upper-cased.
- A taken location returns 409, invalid input 400 with per-field messages, wrong role 403, missing or expired session 401 (the UI then returns to sign in).
- The shuttle is a stored record (identifier, status, battery) shown read-only. It does not simulate movement.
- Unloading is final from the app: the pallet is kept in history as unloaded and cannot be returned to stock.

## Trade-offs and deferred work
- Polling over websockets, and hosted free tiers that sleep.
- No pagination on the map or users (small fixed sizes); the inventory is paginated.
- Deferred: audit log for user changes, rate limiting beyond login, mobile layout polish for the 3D view, broader Playwright coverage (shuttle, theme, password reset, role changes).
