# OptiCrop

AI-powered crop recommendation platform: farmers and researchers enter soil/climate readings (N, P, K, temperature, humidity, pH, rainfall) and get a recommended crop, a suitability analysis against a chosen crop, and dataset-level analytics — all backed by a real (if synthetic-dataset) classifier, not a stubbed response.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/opticrop run dev` — run the web app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec after editing `lib/api-spec/openapi.yaml`
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY` (all auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Clerk (`@clerk/express`) for auth
- Web: React + Vite, Clerk (`@clerk/react`) for auth UI
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec) → `@workspace/api-zod`, `@workspace/api-client-react`
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source-of-truth API contract (all routes/schemas)
- `lib/db/src/schema/` — Drizzle tables: `users`, `predictions`, `contactMessages`
- `artifacts/api-server/src/lib/cropData.ts` — reference crop profiles (ideal N/P/K/temp/humidity/pH/rainfall + agronomy text) for ~22 crops
- `artifacts/api-server/src/lib/cropEngine.ts` — synthetic dataset generation + classifiers (k-NN, weighted k-NN, nearest-centroid) + analytics computations (feature importance, correlation, histograms)
- `artifacts/api-server/src/lib/auth.ts` — Clerk `requireAuth`/`requireAdmin` middleware + JIT user provisioning
- `artifacts/opticrop/src/pages/` — one file per route (dashboard, predict, suitability, analytics, history, admin, contact, sign-in, sign-up, home)

## Architecture decisions

- This project's original spec described a Python/Flask/scikit-learn app; the user explicitly approved adapting it to this project's native Node/TypeScript stack instead of introducing Python. The prediction "model" is a real (not mocked) classifier trained at server startup on a deterministically-generated synthetic dataset built from realistic per-crop centroid/std-dev profiles — accuracy and model-comparison numbers are genuine measurements against a held-out split, not fabricated.
- Auth uses Replit-managed Clerk (not Replit Auth) per platform policy, since the user did not explicitly request Replit Auth.
- Roles: local `users` table has a `role` column (`user`/`admin`). The very first account ever created is auto-promoted to `admin` on JIT provisioning as a bootstrap mechanism — there is no other way to reach the admin panel initially.
- Crop reference data is static, not seeded/stored per-user; predictions/contact messages persist per real usage (no fake demo predictions were seeded, to keep history/admin views organically reflecting real activity).

## Product

- Public: landing page, contact form.
- Authenticated: dashboard (stats, crop distribution, weather/soil widgets, recent predictions), predict (crop recommendation), suitability analysis (compare inputs against a chosen crop), analytics (model comparison, feature importance, correlation heatmap, distributions), prediction history (search/filter/delete/CSV export), admin panel (users, predictions, messages, platform stats) — admin-only.

## User preferences

- User approved adapting the original Flask/Python spec to this project's native Node/TypeScript stack rather than introducing Python.

## Gotchas

- Protected pages must gate their data-fetching hooks with `enabled: isLoaded && isSignedIn` (Clerk's `useUser()`) — otherwise signed-out visitors trigger 401 retry loops and see a blank page instead of a sign-in prompt.
- After changing `lib/db/src/schema/*`, rebuild `lib/db`'s TS project references (`npx tsc -b lib/db`, or wipe `lib/db/tsconfig.tsbuildinfo`) before `pnpm --filter @workspace/api-server run typecheck` — otherwise stale `.d.ts` output makes new exports look missing.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
